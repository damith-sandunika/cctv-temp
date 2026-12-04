package com.lumina.backend.controller;

import com.lumina.backend.model.SystemSetting;
import com.lumina.backend.repository.SystemSettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class SystemSettingController {

    private final SystemSettingRepository settingRepository;
    private final DataSource dataSource;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getSettings() {
        SystemSetting setting = settingRepository.findById(1L)
                .orElseGet(() -> settingRepository.save(SystemSetting.builder().id(1L).build()));

        Map<String, Object> response = new HashMap<>();
        response.put("jwtExpiryHours", setting.getJwtExpiryHours());
        response.put("backupFrequency", setting.getBackupFrequency());
        response.put("emailAlerts", setting.getEmailAlerts());
        response.put("lowStockThreshold", setting.getLowStockThreshold());
        response.put("databaseStatus", resolveDbInfo());
        return ResponseEntity.ok(response);
    }

    @PutMapping
    public ResponseEntity<Map<String, Object>> updateSettings(@RequestBody SystemSetting incoming) {
        SystemSetting setting = settingRepository.findById(1L)
                .orElseGet(() -> SystemSetting.builder().id(1L).build());

        if (incoming.getJwtExpiryHours() != null) setting.setJwtExpiryHours(incoming.getJwtExpiryHours());
        if (incoming.getBackupFrequency() != null) setting.setBackupFrequency(incoming.getBackupFrequency());
        if (incoming.getEmailAlerts() != null) setting.setEmailAlerts(incoming.getEmailAlerts());
        if (incoming.getLowStockThreshold() != null) setting.setLowStockThreshold(incoming.getLowStockThreshold());
        setting.setUpdatedAt(LocalDateTime.now());
        settingRepository.save(setting);

        return getSettings();
    }

    private String resolveDbInfo() {
        try (Connection conn = dataSource.getConnection()) {
            return conn.getMetaData().getDatabaseProductName() + " (" + conn.getMetaData().getURL() + ")";
        } catch (Exception ex) {
            return "Disconnected";
        }
    }
}
