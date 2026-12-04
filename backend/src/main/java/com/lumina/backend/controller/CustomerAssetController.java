package com.lumina.backend.controller;

import com.lumina.backend.model.CustomerAsset;
import com.lumina.backend.repository.ClientRepository;
import com.lumina.backend.repository.CustomerAssetRepository;
import com.lumina.backend.security.services.AuthHelper;
import com.lumina.backend.security.services.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assets")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class CustomerAssetController {

    private final CustomerAssetRepository assetRepository;
    private final ClientRepository clientRepository;
    private final AuthHelper authHelper;

    @GetMapping
    @PreAuthorize("hasRole('CLIENT') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public List<CustomerAsset> getAssets(@RequestParam(required = false) String clientId) {
        UserDetailsImpl user = authHelper.currentUser();
        if (authHelper.isAdminOrSuperAdmin()) {
            return (clientId != null && !clientId.isBlank()) ? assetRepository.findByClientId(clientId) : assetRepository.findAll();
        }
        return user != null ? assetRepository.findByClientId(user.getId()) : List.of();
    }

    @PostMapping
    @PreAuthorize("hasRole('CLIENT') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<CustomerAsset> addAsset(@RequestBody CustomerAsset asset) {
        UserDetailsImpl user = authHelper.currentUser();
        if (authHelper.isClient() && user != null) asset.setClientId(user.getId());
        if (asset.getStatus() == null || asset.getStatus().isBlank()) asset.setStatus("ACTIVE");
        CustomerAsset saved = assetRepository.save(asset);
        adjustClientCount(asset.getClientId(), 1);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('CLIENT') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<CustomerAsset> updateAsset(@PathVariable Long id, @RequestBody CustomerAsset updated) {
        UserDetailsImpl user = authHelper.currentUser();
        return assetRepository.findById(id).map(existing -> {
            if (authHelper.isClient() && (user == null || !user.getId().equals(existing.getClientId()))) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).<CustomerAsset>build();
            }
            if (updated.getName() != null) existing.setName(updated.getName());
            if (updated.getBrand() != null) existing.setBrand(updated.getBrand());
            if (updated.getModel() != null) existing.setModel(updated.getModel());
            if (updated.getSerialNumber() != null) existing.setSerialNumber(updated.getSerialNumber());
            if (updated.getCategory() != null) existing.setCategory(updated.getCategory());
            if (updated.getLocation() != null) existing.setLocation(updated.getLocation());
            if (updated.getWarrantyExpiryDate() != null) existing.setWarrantyExpiryDate(updated.getWarrantyExpiryDate());
            if (updated.getIsUnderWarranty() != null) existing.setIsUnderWarranty(updated.getIsUnderWarranty());
            if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
            return ResponseEntity.ok(assetRepository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CLIENT') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteAsset(@PathVariable Long id) {
        UserDetailsImpl user = authHelper.currentUser();
        return assetRepository.findById(id).map(existing -> {
            if (authHelper.isClient() && (user == null || !user.getId().equals(existing.getClientId()))) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).<Void>build();
            }
            adjustClientCount(existing.getClientId(), -1);
            assetRepository.delete(existing);
            return ResponseEntity.noContent().<Void>build();
        }).orElse(ResponseEntity.notFound().build());
    }

    private void adjustClientCount(String clientId, int delta) {
        if (clientId == null) return;
        clientRepository.findAll().stream()
                .filter(c -> clientId.equals(c.getUserId()) || clientId.equals(String.valueOf(c.getId())))
                .findFirst()
                .ifPresent(c -> {
                    c.setRegisteredAssetsCount(Math.max(0, c.getRegisteredAssetsCount() + delta));
                    clientRepository.save(c);
                });
    }
}
