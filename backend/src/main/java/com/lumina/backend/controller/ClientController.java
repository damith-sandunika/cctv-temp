package com.lumina.backend.controller;

import com.lumina.backend.model.ClientProfile;
import com.lumina.backend.model.ERole;
import com.lumina.backend.model.User;
import com.lumina.backend.repository.ClientRepository;
import com.lumina.backend.repository.UserRepository;
import com.lumina.backend.security.services.AuthHelper;
import com.lumina.backend.security.services.UserDetailsImpl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/clients")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ClientController {

    private final ClientRepository clientRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthHelper authHelper;

    public ClientController(
            ClientRepository clientRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthHelper authHelper) {
        this.clientRepository = clientRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authHelper = authHelper;
    }

    @GetMapping
    @PreAuthorize("hasRole('CLIENT') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public List<ClientProfile> getClients() {
        if (authHelper.isAdminOrSuperAdmin()) return clientRepository.findAll();
        UserDetailsImpl user = authHelper.currentUser();
        if (user == null) return List.of();
        return clientRepository.findAll().stream()
                .filter(c -> user.getId().equals(c.getUserId())
                        || user.getEmail().equalsIgnoreCase(c.getEmail())
                        || user.getFullName().equalsIgnoreCase(c.getFullName()))
                .collect(Collectors.toList());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> addClient(@RequestBody Map<String, String> payload) {
        String fullName = payload.getOrDefault("fullName", "").trim();
        String email = payload.getOrDefault("email", "").trim();
        String phone = payload.getOrDefault("phone", "").trim();
        String address = payload.getOrDefault("address", "").trim();
        String companyName = payload.getOrDefault("companyName", "").trim();
        String clientType = payload.getOrDefault("clientType", "BUSINESS");
        String username = payload.getOrDefault("username", "").trim();
        String rawPassword = payload.getOrDefault("password", "client123");

        if (fullName.isEmpty() || email.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Full name and email are required"));
        }
        boolean duplicateEmail = clientRepository.findAll().stream()
                .anyMatch(c -> email.equalsIgnoreCase(c.getEmail()));
        if (duplicateEmail) {
            return ResponseEntity.badRequest().body(Map.of("message", "A client with this email already exists"));
        }

        String linkedUserId = null;
        if (!username.isEmpty()) {
            if (userRepository.existsByUsername(username)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Login username is already taken"));
            }
            if (userRepository.existsByEmail(email)) {
                return ResponseEntity.badRequest().body(Map.of("message", "A portal user with this email already exists"));
            }
            User clientUser = userRepository.save(User.builder()
                    .username(username).email(email).fullName(fullName)
                    .password(passwordEncoder.encode(rawPassword))
                    .roles(Set.of(ERole.ROLE_CLIENT.name())).enabled(true).build());
            linkedUserId = String.valueOf(clientUser.getId());
        }

        ClientProfile saved = clientRepository.save(ClientProfile.builder()
                .userId(linkedUserId).clientCode("CLI-" + (100 + (long) (Math.random() * 900)))
                .fullName(fullName).companyName(companyName.isEmpty() ? null : companyName)
                .clientType(clientType).email(email).phone(phone).address(address)
                .status("ACTIVE").registeredDate(LocalDate.now()).build());

        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<ClientProfile> updateClient(@PathVariable Long id, @RequestBody ClientProfile updated) {
        Optional<ClientProfile> existingOpt = clientRepository.findById(id);
        if (existingOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        ClientProfile client = existingOpt.get();
        if (updated.getFullName() != null) client.setFullName(updated.getFullName());
        if (updated.getCompanyName() != null) client.setCompanyName(updated.getCompanyName());
        if (updated.getClientType() != null) client.setClientType(updated.getClientType());
        if (updated.getEmail() != null) client.setEmail(updated.getEmail());
        if (updated.getPhone() != null) client.setPhone(updated.getPhone());
        if (updated.getAddress() != null) client.setAddress(updated.getAddress());
        if (updated.getStatus() != null) client.setStatus(updated.getStatus());
        return ResponseEntity.ok(clientRepository.save(client));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteClient(@PathVariable Long id) {
        Optional<ClientProfile> existingOpt = clientRepository.findById(id);
        if (existingOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        ClientProfile client = existingOpt.get();
        if (client.getUserId() != null && client.getUserId().matches("\\d+")) {
            userRepository.deleteById(Long.parseLong(client.getUserId()));
        }
        clientRepository.delete(client);
        return ResponseEntity.noContent().build();
    }
}
