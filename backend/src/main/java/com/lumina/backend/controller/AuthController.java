package com.lumina.backend.controller;

import com.lumina.backend.dto.request.LoginRequest;
import com.lumina.backend.dto.request.SignupRequest;
import com.lumina.backend.dto.response.JwtResponse;
import com.lumina.backend.dto.response.MessageResponse;
import com.lumina.backend.model.ClientProfile;
import com.lumina.backend.model.ERole;
import com.lumina.backend.model.User;
import com.lumina.backend.repository.ClientRepository;
import com.lumina.backend.repository.UserRepository;
import com.lumina.backend.security.jwt.JwtUtils;
import com.lumina.backend.security.services.UserDetailsImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    @PostMapping("/signin")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        return ResponseEntity.ok(JwtResponse.builder()
                .token(jwt)
                .type("Bearer")
                .id(userDetails.getId())
                .username(userDetails.getUsername())
                .email(userDetails.getEmail())
                .fullName(userDetails.getFullName())
                .roles(roles)
                .build());
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerClient(@Valid @RequestBody SignupRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Username is already taken!", false));
        }
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Email is already in use!", false));
        }

        String displayName = (signUpRequest.getFullName() != null && !signUpRequest.getFullName().isBlank())
                ? signUpRequest.getFullName().trim()
                : signUpRequest.getUsername().trim();

        // Public self-registration is strictly restricted to ROLE_CLIENT
        User user = User.builder()
                .username(signUpRequest.getUsername().trim())
                .email(signUpRequest.getEmail().trim())
                .fullName(displayName)
                .password(passwordEncoder.encode(signUpRequest.getPassword()))
                .roles(Set.of(ERole.ROLE_CLIENT.name()))
                .enabled(true)
                .build();
        User savedUser = userRepository.save(user);

        clientRepository.save(ClientProfile.builder()
                .userId(String.valueOf(savedUser.getId()))
                .clientCode("CLI-" + (100 + (long) (Math.random() * 900)))
                .fullName(displayName)
                .clientType("INDIVIDUAL")
                .email(signUpRequest.getEmail().trim())
                .status("ACTIVE")
                .registeredDate(LocalDate.now())
                .build());

        return ResponseEntity.ok(new MessageResponse("Client account registered successfully!", true));
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody(required = false) Map<String, String> payload) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserDetailsImpl details)) {
            return ResponseEntity.status(401).body(new MessageResponse("Authentication required", false));
        }
        Map<String, String> body = payload != null ? payload : Map.of();
        String currentPassword = body.getOrDefault("currentPassword", "");
        String newPassword = body.getOrDefault("newPassword", "");
        if (newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(new MessageResponse("New password must be at least 6 characters", false));
        }
        User user = userRepository.findById(Long.parseLong(details.getId())).orElse(null);
        if (user == null || !passwordEncoder.matches(currentPassword, user.getPassword())) {
            return ResponseEntity.badRequest().body(new MessageResponse("Current password is incorrect", false));
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        return ResponseEntity.ok(new MessageResponse("Password updated successfully", true));
    }
}
