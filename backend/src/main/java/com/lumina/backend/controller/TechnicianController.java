package com.lumina.backend.controller;

import com.lumina.backend.model.ERole;
import com.lumina.backend.model.Technician;
import com.lumina.backend.model.User;
import com.lumina.backend.repository.TechnicianRepository;
import com.lumina.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/technicians")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
@PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
public class TechnicianController {

    private final TechnicianRepository technicianRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public List<Technician> getAllTechnicians() {
        return technicianRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> addTechnician(@RequestBody Map<String, String> payload) {
        String fullName = payload.getOrDefault("fullName", "").trim();
        String email = payload.getOrDefault("email", "").trim();
        String phone = payload.getOrDefault("phone", "").trim();
        String specialization = payload.getOrDefault("specialization", "CCTV Systems").trim();
        String nicNumber = payload.getOrDefault("nicNumber", "").trim();
        String username = payload.getOrDefault("username", "").trim();
        String rawPassword = payload.getOrDefault("password", "tech123");

        if (fullName.isEmpty() || email.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Full name and email are required"));
        }
        boolean duplicateEmail = technicianRepository.findAll().stream()
                .anyMatch(t -> email.equalsIgnoreCase(t.getEmail()));
        if (duplicateEmail) {
            return ResponseEntity.badRequest().body(Map.of("message", "A technician with this email already exists"));
        }

        String linkedUserId = null;
        if (!username.isEmpty()) {
            if (userRepository.existsByUsername(username)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Login username is already taken"));
            }
            if (userRepository.existsByEmail(email)) {
                return ResponseEntity.badRequest().body(Map.of("message", "A portal user with this email already exists"));
            }
            User techUser = userRepository.save(User.builder()
                    .username(username).email(email).fullName(fullName)
                    .password(passwordEncoder.encode(rawPassword))
                    .roles(Set.of(ERole.ROLE_TECHNICIAN.name())).enabled(true).build());
            linkedUserId = String.valueOf(techUser.getId());
        }

        Technician saved = technicianRepository.save(Technician.builder()
                .userId(linkedUserId)
                .employeeId("TECH-" + (100 + (long) (Math.random() * 900)))
                .fullName(fullName).email(email).phone(phone)
                .specialization(specialization).nicNumber(nicNumber).status("AVAILABLE").build());

        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Technician> updateTechnician(@PathVariable Long id, @RequestBody Technician updated) {
        return technicianRepository.findById(id).map(tech -> {
            if (updated.getFullName() != null) tech.setFullName(updated.getFullName());
            if (updated.getEmail() != null) tech.setEmail(updated.getEmail());
            if (updated.getPhone() != null) tech.setPhone(updated.getPhone());
            if (updated.getSpecialization() != null) tech.setSpecialization(updated.getSpecialization());
            if (updated.getNicNumber() != null) tech.setNicNumber(updated.getNicNumber());
            if (updated.getStatus() != null) tech.setStatus(updated.getStatus());
            return ResponseEntity.ok(technicianRepository.save(tech));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Technician> updateStatus(@PathVariable Long id, @RequestParam String status) {
        return technicianRepository.findById(id).map(tech -> {
            tech.setStatus(status);
            return ResponseEntity.ok(technicianRepository.save(tech));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTechnician(@PathVariable Long id) {
        return technicianRepository.findById(id).map(tech -> {
            if (tech.getUserId() != null && tech.getUserId().matches("\\d+")) {
                userRepository.deleteById(Long.parseLong(tech.getUserId()));
            }
            technicianRepository.delete(tech);
            return ResponseEntity.noContent().<Void>build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
