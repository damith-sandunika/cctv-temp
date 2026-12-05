package com.lumina.backend.controller;

import com.lumina.backend.model.ServiceTicket;
import com.lumina.backend.model.TicketStatus;
import com.lumina.backend.repository.ClientRepository;
import com.lumina.backend.repository.TechnicianRepository;
import com.lumina.backend.repository.TicketRepository;
import com.lumina.backend.security.services.AuthHelper;
import com.lumina.backend.security.services.UserDetailsImpl;
import com.lumina.backend.util.CodeGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketController {

    private final TicketRepository ticketRepository;
    private final TechnicianRepository technicianRepository;
    private final ClientRepository clientRepository;
    private final AuthHelper authHelper;

    @GetMapping
    public List<ServiceTicket> getTicketsForCurrentRole() {
        UserDetailsImpl user = authHelper.currentUser();
        List<ServiceTicket> all = ticketRepository.findAll();
        if (authHelper.isAdminOrSuperAdmin()) return all;
        if (authHelper.isTechnician() && user != null) {
            return all.stream().filter(t -> isAssignedTech(t, user)).collect(Collectors.toList());
        }
        if (authHelper.isClient() && user != null) {
            return all.stream().filter(t -> isOwnerClient(t, user)).collect(Collectors.toList());
        }
        return List.of();
    }

    @PostMapping
    @PreAuthorize("hasRole('CLIENT') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<ServiceTicket> createTicket(@RequestBody ServiceTicket ticket) {
        UserDetailsImpl user = authHelper.currentUser();
        if (ticket.getTicketNumber() == null || ticket.getTicketNumber().isBlank()) {
            ticket.setTicketNumber(CodeGenerator.nextCode("TKT"));
        }
        if (authHelper.isClient() && user != null) {
            ticket.setClientId(user.getId());
            ticket.setClientName(user.getFullName());
            ticket.setStatus(TicketStatus.OPEN);
            ticket.setAssignedTechnicianId(null);
            ticket.setAssignedTechnicianName(null);
            ticket.setAssignedTechnicianPhone(null);
        }
        ticket.setCreatedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());
        ServiceTicket saved = ticketRepository.save(ticket);
        syncCounters();
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ServiceTicket> updateTicket(@PathVariable Long id, @RequestBody ServiceTicket updated) {
        UserDetailsImpl user = authHelper.currentUser();
        return ticketRepository.findById(id).map(existing -> {
            if (authHelper.isAdminOrSuperAdmin()) {
                if (updated.getSubject() != null) existing.setSubject(updated.getSubject());
                if (updated.getDescription() != null) existing.setDescription(updated.getDescription());
                if (updated.getServiceType() != null) existing.setServiceType(updated.getServiceType());
                if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
                if (updated.getPriority() != null) existing.setPriority(updated.getPriority());
                if (updated.getResolutionNotes() != null) existing.setResolutionNotes(updated.getResolutionNotes());
                if (updated.getScheduledDate() != null) existing.setScheduledDate(updated.getScheduledDate());
                if (updated.getScheduledTime() != null) existing.setScheduledTime(updated.getScheduledTime());
                if (updated.getAssignedTechnicianId() != null) {
                    existing.setAssignedTechnicianId(updated.getAssignedTechnicianId());
                    existing.setAssignedTechnicianName(updated.getAssignedTechnicianName());
                    existing.setAssignedTechnicianPhone(updated.getAssignedTechnicianPhone());
                }
            } else if (authHelper.isTechnician() && user != null && isAssignedTech(existing, user)) {
                if (updated.getStatus() == TicketStatus.IN_PROGRESS || updated.getStatus() == TicketStatus.RESOLVED) {
                    existing.setStatus(updated.getStatus());
                }
                if (updated.getResolutionNotes() != null) existing.setResolutionNotes(updated.getResolutionNotes());
            } else if (authHelper.isClient() && user != null && isOwnerClient(existing, user) && existing.getStatus() == TicketStatus.OPEN) {
                if (updated.getSubject() != null) existing.setSubject(updated.getSubject());
                if (updated.getDescription() != null) existing.setDescription(updated.getDescription());
                if (updated.getPriority() != null) existing.setPriority(updated.getPriority());
                if (updated.getServiceType() != null) existing.setServiceType(updated.getServiceType());
            } else {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).<ServiceTicket>build();
            }
            existing.setUpdatedAt(LocalDateTime.now());
            ServiceTicket saved = ticketRepository.save(existing);
            syncCounters();
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CLIENT') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteTicket(@PathVariable Long id) {
        UserDetailsImpl user = authHelper.currentUser();
        return ticketRepository.findById(id).map(existing -> {
            boolean allowed = authHelper.isAdminOrSuperAdmin()
                    || (authHelper.isClient() && user != null && isOwnerClient(existing, user) && existing.getStatus() == TicketStatus.OPEN);
            if (!allowed) return ResponseEntity.status(HttpStatus.FORBIDDEN).<Void>build();
            ticketRepository.delete(existing);
            syncCounters();
            return ResponseEntity.noContent().<Void>build();
        }).orElse(ResponseEntity.notFound().build());
    }

    private void syncCounters() {
        List<ServiceTicket> all = ticketRepository.findAll();
        technicianRepository.findAll().forEach(tech -> {
            String techId = String.valueOf(tech.getId());
            long active = all.stream()
                    .filter(t -> isTechMatch(t, techId, tech.getUserId(), tech.getFullName()))
                    .filter(t -> t.getStatus() == TicketStatus.OPEN || t.getStatus() == TicketStatus.IN_PROGRESS)
                    .count();
            long completed = all.stream()
                    .filter(t -> isTechMatch(t, techId, tech.getUserId(), tech.getFullName()))
                    .filter(t -> t.getStatus() == TicketStatus.RESOLVED || t.getStatus() == TicketStatus.CLOSED)
                    .count();
            tech.setActiveJobsCount((int) active);
            tech.setCompletedJobsCount((int) completed);
            technicianRepository.save(tech);
        });
        clientRepository.findAll().forEach(client -> {
            String clientId = String.valueOf(client.getId());
            long active = all.stream()
                    .filter(t -> clientId.equals(t.getClientId())
                            || (client.getUserId() != null && client.getUserId().equals(t.getClientId()))
                            || client.getFullName().equalsIgnoreCase(t.getClientName()))
                    .filter(t -> t.getStatus() == TicketStatus.OPEN || t.getStatus() == TicketStatus.IN_PROGRESS)
                    .count();
            client.setActiveTicketsCount((int) active);
            clientRepository.save(client);
        });
    }

    private boolean isTechMatch(ServiceTicket t, String techId, String userId, String fullName) {
        return techId.equals(t.getAssignedTechnicianId())
                || (userId != null && userId.equals(t.getAssignedTechnicianId()))
                || (fullName != null && fullName.equalsIgnoreCase(t.getAssignedTechnicianName()));
    }

    private boolean isAssignedTech(ServiceTicket t, UserDetailsImpl user) {
        return user.getId().equals(t.getAssignedTechnicianId()) || user.getFullName().equalsIgnoreCase(t.getAssignedTechnicianName());
    }

    private boolean isOwnerClient(ServiceTicket t, UserDetailsImpl user) {
        return user.getId().equals(t.getClientId()) || user.getFullName().equalsIgnoreCase(t.getClientName());
    }
}
