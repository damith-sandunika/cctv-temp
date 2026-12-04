package com.lumina.backend.controller;

import com.lumina.backend.model.Product;
import com.lumina.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class ProductController {

    private final ProductRepository productRepository;

    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Product> createProduct(@RequestBody Product product) {
        if (product.getSku() == null || product.getSku().isBlank()) {
            product.setSku("SKU-" + (1000 + (long) (Math.random() * 9000)));
        }
        product.setCreatedAt(LocalDateTime.now());
        product.setUpdatedAt(LocalDateTime.now());
        return ResponseEntity.ok(productRepository.save(product));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product updated) {
        return productRepository.findById(id).map(existing -> {
            if (updated.getName() != null) existing.setName(updated.getName());
            if (updated.getSku() != null && !updated.getSku().isBlank()) existing.setSku(updated.getSku());
            if (updated.getBrand() != null) existing.setBrand(updated.getBrand());
            if (updated.getModel() != null) existing.setModel(updated.getModel());
            if (updated.getCategory() != null) existing.setCategory(updated.getCategory());
            if (updated.getCurrentStock() != null) existing.setCurrentStock(Math.max(0, updated.getCurrentStock()));
            if (updated.getThresholdLimit() != null) existing.setThresholdLimit(updated.getThresholdLimit());
            if (updated.getUnitPrice() != null) existing.setUnitPrice(updated.getUnitPrice());
            if (updated.getDescription() != null) existing.setDescription(updated.getDescription());
            existing.setUpdatedAt(LocalDateTime.now());
            return ResponseEntity.ok(productRepository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/stock")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Product> adjustStock(@PathVariable Long id, @RequestParam Integer delta) {
        return productRepository.findById(id).map(prod -> {
            prod.setCurrentStock(Math.max(0, prod.getCurrentStock() + delta));
            prod.setUpdatedAt(LocalDateTime.now());
            return ResponseEntity.ok(productRepository.save(prod));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        if (!productRepository.existsById(id)) return ResponseEntity.notFound().build();
        productRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
