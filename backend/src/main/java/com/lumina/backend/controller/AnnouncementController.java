package com.lumina.backend.controller;

import com.lumina.backend.model.SystemAnnouncement;
import com.lumina.backend.repository.AnnouncementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/announcements")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class AnnouncementController {

    private final AnnouncementRepository announcementRepository;

    @GetMapping
    public List<SystemAnnouncement> getActiveAnnouncements() {
        return announcementRepository.findByIsActiveTrue();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<SystemAnnouncement> createAnnouncement(@RequestBody SystemAnnouncement announcement) {
        return ResponseEntity.ok(announcementRepository.save(announcement));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<SystemAnnouncement> updateAnnouncement(
            @PathVariable Long id,
            @RequestBody SystemAnnouncement updated) {
        return announcementRepository.findById(id).map(ann -> {
            if (updated.getTitle() != null) ann.setTitle(updated.getTitle());
            if (updated.getContent() != null) ann.setContent(updated.getContent());
            if (updated.getDate() != null) ann.setDate(updated.getDate());
            if (updated.getType() != null) ann.setType(updated.getType());
            if (updated.getIsActive() != null) ann.setIsActive(updated.getIsActive());
            return ResponseEntity.ok(announcementRepository.save(ann));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> deleteAnnouncement(@PathVariable Long id) {
        return announcementRepository.findById(id).map(ann -> {
            announcementRepository.delete(ann);
            return ResponseEntity.noContent().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
