package com.lumina.backend.util;

import java.security.SecureRandom;

/**
 * Generates collision-resistant reference codes for tickets, requests, SKUs, and profiles.
 */
public final class CodeGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String ALPHANUM = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";

    private CodeGenerator() {
    }

    public static String nextCode(String prefix) {
        StringBuilder sb = new StringBuilder(prefix.length() + 7);
        sb.append(prefix).append('-');
        for (int i = 0; i < 6; i++) {
            sb.append(ALPHANUM.charAt(RANDOM.nextInt(ALPHANUM.length())));
        }
        return sb.toString();
    }
}
