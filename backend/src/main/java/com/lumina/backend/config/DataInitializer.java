package com.lumina.backend.config;

import com.lumina.backend.model.ERole;
import com.lumina.backend.model.SystemSetting;
import com.lumina.backend.model.User;
import com.lumina.backend.repository.SystemSettingRepository;
import com.lumina.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Set;

/**
 * Seeds only the base authentication accounts and system defaults required for initial access.
 * All operational data (clients, technicians, products, tickets) is created dynamically at runtime.
 */
@Slf4j
@Configuration
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final SystemSettingRepository settingRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${lumina.seed.superadmin-password:superadmin123}")
    private String superAdminPassword;

    @Value("${lumina.seed.admin-password:admin123}")
    private String adminPassword;

    @Value("${lumina.seed.technician-password:tech123}")
    private String technicianPassword;

    @Value("${lumina.seed.client-password:client123}")
    private String clientPassword;

    @Override
    public void run(String... args) {
        seedUser("superadmin", "superadmin@lumina.com", "Super Administrator", superAdminPassword, Set.of(ERole.ROLE_SUPER_ADMIN.name()));
        seedUser("admin", "admin@lumina.com", "Operations Administrator", adminPassword, Set.of(ERole.ROLE_ADMIN.name()));
        seedUser("technician", "technician@lumina.com", "Field Technician", technicianPassword, Set.of(ERole.ROLE_TECHNICIAN.name()));
        seedUser("client", "client@lumina.com", "Customer Account", clientPassword, Set.of(ERole.ROLE_CLIENT.name()));

        if (settingRepository.count() == 0) {
            settingRepository.save(SystemSetting.builder()
                    .id(1L)
                    .jwtExpiryHours(24)
                    .backupFrequency("DAILY")
                    .emailAlerts(true)
                    .lowStockThreshold(5)
                    .build());
        }
    }

    private void seedUser(String username, String email, String fullName, String rawPassword, Set<String> roles) {
        if (!userRepository.existsByUsername(username)) {
            userRepository.save(User.builder()
                    .username(username)
                    .email(email)
                    .fullName(fullName)
                    .password(passwordEncoder.encode(rawPassword))
                    .roles(roles)
                    .enabled(true)
                    .build());
            log.info("Provisioned base role user: {} [{}]", username, roles);
        }
    }
}
