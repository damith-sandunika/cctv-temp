package com.lumina.backend.controller;

import com.lumina.backend.model.User;
import com.lumina.backend.repository.UserRepository;
import com.lumina.backend.security.services.AuthHelper;
import com.lumina.backend.security.services.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users/admins")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class AdminUserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthHelper authHelper;

    @GetMapping
    public List<Map<String, Object>> getAdminUsers() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRoles().contains("ROLE_ADMIN") || u.getRoles().contains("ROLE_SUPER_ADMIN"))
                .map(this::toSafeDto)
                .collect(Collectors.toList());
    }

    @PostMapping
    public ResponseEntity<?> createAdminUser(@RequestBody Map<String, String> payload) {
        String username = payload.getOrDefault("username", "").trim();
        String email = payload.getOrDefault("email", "").trim();
        String fullName = payload.getOrDefault("fullName", "").trim();
        String rawPassword = payload.getOrDefault("password", "");
        String requestedRole = payload.getOrDefault("role", "ROLE_ADMIN");

        if (username.isEmpty() || email.isEmpty() || rawPassword.length() < 6 || userRepository.existsByUsername(username)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Valid unique username, email and 6+ char password required"));
        }
        String effectiveRole = "ROLE_SUPER_ADMIN".equals(requestedRole) ? "ROLE_SUPER_ADMIN" : "ROLE_ADMIN";

        User created = User.builder()
                .username(username)
                .email(email)
                .fullName(fullName.isEmpty() ? username : fullName)
                .password(passwordEncoder.encode(rawPassword))
                .roles(Set.of(effectiveRole))
                .enabled(true)
                .build();

        return ResponseEntity.ok(toSafeDto(userRepository.save(created)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateAdminUser(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        return userRepository.findById(id).map(u -> {
            String fullName = payload.get("fullName");
            String email = payload.get("email");
            String role = payload.get("role");
            String rawPassword = payload.get("password");
            if (fullName != null && !fullName.trim().isEmpty()) u.setFullName(fullName.trim());
            if (email != null && !email.trim().isEmpty()) u.setEmail(email.trim());
            if (role != null && ("ROLE_ADMIN".equals(role) || "ROLE_SUPER_ADMIN".equals(role))) {
                u.setRoles(new HashSet<>(Set.of(role)));
            }
            if (rawPassword != null && !rawPassword.isEmpty()) {
                if (rawPassword.length() < 6) {
                    return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 6 characters"));
                }
                u.setPassword(passwordEncoder.encode(rawPassword));
            }
            return ResponseEntity.ok(toSafeDto(userRepository.save(u)));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/toggle")
    public ResponseEntity<?> toggleStatus(@PathVariable Long id) {
        UserDetailsImpl current = authHelper.currentUser();
        if (current != null && String.valueOf(id).equals(current.getId())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Cannot disable your own active account"));
        }
        return userRepository.findById(id)
                .map(u -> {
                    u.setEnabled(!u.isEnabled());
                    return ResponseEntity.ok(toSafeDto(userRepository.save(u)));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAdminUser(@PathVariable Long id) {
        UserDetailsImpl current = authHelper.currentUser();
        if (current != null && String.valueOf(id).equals(current.getId())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Cannot delete your own active account"));
        }
        return userRepository.findById(id)
                .map(u -> {
                    userRepository.delete(u);
                    return ResponseEntity.noContent().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> toSafeDto(User user) {
        String primaryRole = user.getRoles().contains("ROLE_SUPER_ADMIN") ? "Super Admin" : "Operations Admin";
        return Map.of(
                "id", String.valueOf(user.getId()),
                "username", user.getUsername(),
                "name", user.getFullName() != null ? user.getFullName() : user.getUsername(),
                "email", user.getEmail(),
                "role", primaryRole,
                "status", user.isEnabled() ? "ACTIVE" : "INACTIVE"
        );
    }
}
