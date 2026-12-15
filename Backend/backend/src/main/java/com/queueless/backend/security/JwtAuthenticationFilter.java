
package com.queueless.backend.security;

import com.queueless.backend.entity.User;
import com.queueless.backend.repository.UserRepository;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger logger =
            LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private static final Set<String> ALLOWED_ROLES =
            Set.of("STUDENT", "STAFF", "ADMIN");

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository) {

        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader =
                request.getHeader(HttpHeaders.AUTHORIZATION);

        logger.debug("Processing request: {} {}",
                request.getMethod(),
                request.getRequestURI());

        // Skip JWT processing if authentication already exists.
        if (SecurityContextHolder.getContext().getAuthentication() != null) {
            filterChain.doFilter(request, response);
            return;
        }

        // Continue if no Bearer token is provided.
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        // Extract token.
        String token = authHeader.substring(7).trim();

        // Reject empty or malformed JWT strings before parsing.
        if (token.isBlank()) {
            SecurityContextHolder.clearContext();
            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "JWT token is missing"
            );
            return;
        }

        logger.debug("Bearer token length: {}", token.length());
        logger.debug("JWT segment count: {}", token.split("\\.", -1).length);

        // A signed JWT must contain three segments.
        if (token.split("\\.", -1).length != 3) {
            SecurityContextHolder.clearContext();
            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Malformed JWT token"
            );
            return;
        }

        try {
            // Extract and validate JWT subject.
            String collegePin = jwtService.extractCollegePin(token);

            if (collegePin == null || collegePin.isBlank()) {
                throw new IllegalArgumentException(
                        "JWT subject is missing"
                );
            }

            // Find user in database.
            User user = userRepository.findById(collegePin)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "User associated with token not found"
                    ));

            // Validate token against user.
            if (!jwtService.isTokenValid(token, user.getCollegePin())) {
                throw new IllegalArgumentException(
                        "Invalid or expired JWT token"
                );
            }

            // Validate user role.
            if (user.getRole() == null || user.getRole().isBlank()) {
                response.sendError(
                        HttpServletResponse.SC_FORBIDDEN,
                        "User role is not configured"
                );
                return;
            }

            String role = user.getRole()
                    .trim()
                    .toUpperCase(Locale.ROOT);

            if (!ALLOWED_ROLES.contains(role)) {
                response.sendError(
                        HttpServletResponse.SC_FORBIDDEN,
                        "Invalid user role"
                );
                return;
            }

            // Create Spring Security authority.
            SimpleGrantedAuthority authority =
                    new SimpleGrantedAuthority("ROLE_" + role);

            // Create authenticated principal.
            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            user,
                            null,
                            List.of(authority)
                    );

            authentication.setDetails(
                    new WebAuthenticationDetailsSource()
                            .buildDetails(request)
            );

            // Store authentication.
            SecurityContextHolder.getContext()
                    .setAuthentication(authentication);

            logger.debug("JWT authentication successful");
            logger.debug("Granted authority: ROLE_{}", role);

        } catch (JwtException | IllegalArgumentException exception) {

            logger.warn(
                    "JWT authentication failed: {}",
                    exception.getMessage()
            );

            SecurityContextHolder.clearContext();

            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Invalid or expired JWT token"
            );
            return;
        }

        try {
            filterChain.doFilter(request, response);
        } finally {
            logger.debug(
                    "Request completed with status: {}",
                    response.getStatus()
            );
        }
    }
}
