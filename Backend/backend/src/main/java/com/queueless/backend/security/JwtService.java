
package com.queueless.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private long expiration;

    // Generate signing key
    private SecretKey getSigningKey() {

        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                    "JWT secret is not configured"
            );
        }

        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);

        return Keys.hmacShaKeyFor(keyBytes);
    }

    // Generate JWT token using College PIN
    public String generateToken(String collegePin) {

        if (collegePin == null || collegePin.isBlank()) {
            throw new IllegalArgumentException(
                    "College PIN cannot be empty"
            );
        }

        if (expiration <= 0) {
            throw new IllegalStateException(
                    "JWT expiration must be greater than zero"
            );
        }

        Date currentDate = new Date();

        Date expirationDate = new Date(
                currentDate.getTime() + expiration
        );

        return Jwts.builder()
                .subject(collegePin)
                .issuedAt(currentDate)
                .expiration(expirationDate)
                .signWith(getSigningKey())
                .compact();
    }

    // Extract College PIN from JWT
    public String extractCollegePin(String token) {

        return extractAllClaims(token).getSubject();
    }

    // Extract and verify JWT claims
    private Claims extractAllClaims(String token) {

        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException(
                    "JWT token cannot be empty"
            );
        }

        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // Validate JWT
    public boolean isTokenValid(
            String token,
            String collegePin) {

        try {
            Claims claims = extractAllClaims(token);

            String extractedPin = claims.getSubject();

            Date expirationDate = claims.getExpiration();

            return extractedPin != null
                    && extractedPin.equals(collegePin)
                    && expirationDate != null
                    && expirationDate.after(new Date());

        } catch (io.jsonwebtoken.JwtException
                 | IllegalArgumentException exception) {

            return false;
        }
    }
}
