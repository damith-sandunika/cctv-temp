package com.lumina.backend.controller;

import com.lumina.backend.model.TechnicianReport;
import com.lumina.backend.repository.TechnicianReportRepository;
import com.lumina.backend.security.services.AuthHelper;
import com.lumina.backend.security.services.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/technical-reports")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class TechnicianReportController {

    private final TechnicianReportRepository reportRepository;
    private final AuthHelper authHelper;

    @GetMapping
    @PreAuthorize("hasRole('TECHNICIAN') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public List<TechnicianReport> getAllReports() {
        UserDetailsImpl user = authHelper.currentUser();
        List<TechnicianReport> all = reportRepository.findAll();
        if (authHelper.isAdminOrSuperAdmin()) return all;
        if (user == null) return List.of();
        return all.stream()
                .filter(r -> user.getId().equals(r.getTechnicianId())
                        || user.getFullName().equalsIgnoreCase(r.getTechnicianName()))
                .collect(Collectors.toList());
    }

    @PostMapping
    @PreAuthorize("hasRole('TECHNICIAN') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<TechnicianReport> submitReport(@RequestBody TechnicianReport report) {
        UserDetailsImpl user = authHelper.currentUser();
        if (report.getReportNumber() == null || report.getReportNumber().isBlank()) {
            report.setReportNumber("TR-" + (10000 + (long) (Math.random() * 90000)));
        }
        if (authHelper.isTechnician() && user != null) {
            report.setTechnicianId(user.getId());
            report.setTechnicianName(user.getFullName());
            report.setStatus("PENDING_REVIEW");
        }
        if (report.getStatus() == null || report.getStatus().isBlank()) {
            report.setStatus("PENDING_REVIEW");
        }
        report.setCreatedAt(LocalDateTime.now());
        return ResponseEntity.ok(reportRepository.save(report));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<TechnicianReport> updateReportStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return reportRepository.findById(id)
                .map(rep -> {
                    rep.setStatus(status);
                    return ResponseEntity.ok(reportRepository.save(rep));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('TECHNICIAN') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> updateReport(@PathVariable Long id, @RequestBody TechnicianReport updated) {
        UserDetailsImpl user = authHelper.currentUser();
        return reportRepository.findById(id).map(rep -> {
            if (!authHelper.isAdminOrSuperAdmin()) {
                boolean isOwner = user != null && (user.getId().equals(rep.getTechnicianId())
                        || user.getFullName().equalsIgnoreCase(rep.getTechnicianName()));
                if (!isOwner) return ResponseEntity.status(403).build();
                if (!"PENDING_REVIEW".equalsIgnoreCase(rep.getStatus())) {
                    return ResponseEntity.badRequest().body("Only PENDING_REVIEW reports can be edited");
                }
            } else if (updated.getStatus() != null) {
                rep.setStatus(updated.getStatus());
            }
            if (updated.getWorkDone() != null) rep.setWorkDone(updated.getWorkDone());
            if (updated.getFindings() != null) rep.setFindings(updated.getFindings());
            if (updated.getServiceDate() != null) rep.setServiceDate(updated.getServiceDate());
            if (updated.getPartsUsedJson() != null) rep.setPartsUsedJson(updated.getPartsUsedJson());
            return ResponseEntity.ok(reportRepository.save(rep));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('TECHNICIAN') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> deleteReport(@PathVariable Long id) {
        UserDetailsImpl user = authHelper.currentUser();
        return reportRepository.findById(id).map(rep -> {
            if (!authHelper.isAdminOrSuperAdmin()) {
                boolean isOwner = user != null && (user.getId().equals(rep.getTechnicianId())
                        || user.getFullName().equalsIgnoreCase(rep.getTechnicianName()));
                if (!isOwner) return ResponseEntity.status(403).build();
                if (!"PENDING_REVIEW".equalsIgnoreCase(rep.getStatus())) {
                    return ResponseEntity.badRequest().body("Only PENDING_REVIEW reports can be deleted");
                }
            }
            reportRepository.delete(rep);
            return ResponseEntity.noContent().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
