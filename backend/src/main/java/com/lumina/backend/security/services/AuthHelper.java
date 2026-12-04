package com.lumina.backend.security.services;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class AuthHelper {

    public UserDetailsImpl currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UserDetailsImpl details) {
            return details;
        }
        return null;
    }

    public boolean hasRole(String role) {
        UserDetailsImpl user = currentUser();
        if (user == null) return false;
        return user.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(role));
    }

    public boolean isAdminOrSuperAdmin() {
        return hasRole("ROLE_ADMIN") || hasRole("ROLE_SUPER_ADMIN");
    }

    public boolean isTechnician() {
        return hasRole("ROLE_TECHNICIAN") && !isAdminOrSuperAdmin();
    }

    public boolean isClient() {
        return hasRole("ROLE_CLIENT") && !isAdminOrSuperAdmin() && !hasRole("ROLE_TECHNICIAN");
    }
}
