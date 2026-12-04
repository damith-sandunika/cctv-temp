package com.lumina.backend.controller;

import com.lumina.backend.model.ProductRequest;
import com.lumina.backend.repository.ProductRequestRepository;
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
@RequestMapping("/api/product-requests")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class ProductRequestController {

    private final ProductRequestRepository requestRepository;
    private final AuthHelper authHelper;

    @GetMapping
    public List<ProductRequest> getRequests() {
        UserDetailsImpl user = authHelper.currentUser();
        List<ProductRequest> all = requestRepository.findAll();
        if (authHelper.isAdminOrSuperAdmin()) return all;
        if (user == null) return List.of();
        return all.stream()
                .filter(r -> user.getId().equals(r.getRequesterId())
                        || user.getFullName().equalsIgnoreCase(r.getRequesterName()))
                .collect(Collectors.toList());
    }

    @PostMapping
    @PreAuthorize("hasRole('CLIENT') or hasRole('TECHNICIAN') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<ProductRequest> createRequest(@RequestBody ProductRequest request) {
        UserDetailsImpl user = authHelper.currentUser();
        if (request.getRequestNumber() == null || request.getRequestNumber().isBlank()) {
            request.setRequestNumber("REQ-" + (1000 + (long) (Math.random() * 9000)));
        }
        if (!authHelper.isAdminOrSuperAdmin() && user != null) {
            request.setRequesterId(user.getId());
            request.setRequesterName(user.getFullName());
            request.setRequesterType(authHelper.isTechnician() ? "TECHNICIAN" : "CLIENT");
            request.setStatus("PENDING");
            request.setReviewedBy(null);
            request.setReviewedAt(null);
        }
        if (request.getStatus() == null || request.getStatus().isBlank()) {
            request.setStatus("PENDING");
        }
        request.setCreatedAt(LocalDateTime.now());
        return ResponseEntity.ok(requestRepository.save(request));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<ProductRequest> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String reviewer,
            @RequestParam(required = false) String notes) {
        UserDetailsImpl user = authHelper.currentUser();
        String reviewerName = reviewer != null ? reviewer : (user != null ? user.getFullName() : "Admin Officer");
        return requestRepository.findById(id)
                .map(req -> {
                    req.setStatus(status);
                    req.setReviewedBy(reviewerName);
                    req.setReviewedAt(LocalDateTime.now());
                    if (notes != null) req.setAdminNotes(notes);
                    return ResponseEntity.ok(requestRepository.save(req));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('CLIENT') or hasRole('TECHNICIAN') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> updateRequest(@PathVariable Long id, @RequestBody ProductRequest updated) {
        UserDetailsImpl user = authHelper.currentUser();
        return requestRepository.findById(id).map(req -> {
            if (authHelper.isAdminOrSuperAdmin()) {
                if (updated.getRequestedItemsJson() != null) req.setRequestedItemsJson(updated.getRequestedItemsJson());
                if (updated.getRelatedTicketNumber() != null) req.setRelatedTicketNumber(updated.getRelatedTicketNumber());
                if (updated.getAdminNotes() != null) req.setAdminNotes(updated.getAdminNotes());
                if (updated.getStatus() != null) {
                    req.setStatus(updated.getStatus());
                    req.setReviewedBy(user != null ? user.getFullName() : "Admin Officer");
                    req.setReviewedAt(LocalDateTime.now());
                }
                return ResponseEntity.ok(requestRepository.save(req));
            }
            boolean isOwner = user != null && (user.getId().equals(req.getRequesterId())
                    || user.getFullName().equalsIgnoreCase(req.getRequesterName()));
            if (!isOwner) return ResponseEntity.status(403).build();
            if (!"PENDING".equalsIgnoreCase(req.getStatus())) {
                return ResponseEntity.badRequest().body("Only PENDING requests can be edited");
            }
            if (updated.getRequestedItemsJson() != null) req.setRequestedItemsJson(updated.getRequestedItemsJson());
            if (updated.getRelatedTicketNumber() != null) req.setRelatedTicketNumber(updated.getRelatedTicketNumber());
            return ResponseEntity.ok(requestRepository.save(req));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CLIENT') or hasRole('TECHNICIAN') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> deleteRequest(@PathVariable Long id) {
        UserDetailsImpl user = authHelper.currentUser();
        return requestRepository.findById(id).map(req -> {
            if (!authHelper.isAdminOrSuperAdmin()) {
                boolean isOwner = user != null && (user.getId().equals(req.getRequesterId())
                        || user.getFullName().equalsIgnoreCase(req.getRequesterName()));
                if (!isOwner) return ResponseEntity.status(403).build();
                if (!"PENDING".equalsIgnoreCase(req.getStatus())) {
                    return ResponseEntity.badRequest().body("Only PENDING requests can be deleted");
                }
            }
            requestRepository.delete(req);
            return ResponseEntity.noContent().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
