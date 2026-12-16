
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

        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);

        logger.info("JWT FILTER EXECUTED: {} {}",
                request.getMethod(), request.getRequestURI());

        logger.info("Authorization header present: {}",
                authHeader != null);

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            logger.warn("Bearer token missing or incorrectly formatted");
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7).trim();

        try {
            logger.info("JWT extraction started");

            String collegePin = jwtService.extractCollegePin(token);

            logger.info("JWT subject extracted successfully");

            User user = userRepository.findById(collegePin)
                    .orElse(null);

            if (user == null) {
                logger.warn("JWT subject does not match an existing user");
                reject(response, "User not found");
                return;
            }

            logger.info("User lookup successful");

            if (!jwtService.isTokenValid(token, user.getCollegePin())) {
                logger.warn("JWT validation returned false");
                reject(response, "Invalid or expired token");
                return;
            }

            String role = user.getRole();

            if (role == null || role.isBlank()) {
                reject(response, "User role missing");
                return;
            }

            role = role.trim().toUpperCase(Locale.ROOT);

            if (!ALLOWED_ROLES.contains(role)) {
                reject(response, "Invalid user role");
                return;
            }

            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            user,
                            null,
                            List.of(new SimpleGrantedAuthority("ROLE_" + role))
                    );

            authentication.setDetails(
                    new WebAuthenticationDetailsSource()
                            .buildDetails(request)
            );

            SecurityContextHolder.getContext()
                    .setAuthentication(authentication);

            logger.info("JWT AUTHENTICATION SUCCESSFUL. Role: {}", role);

            filterChain.doFilter(request, response);

        } catch (JwtException | IllegalArgumentException exception) {

            logger.error("JWT processing failed", exception);
            reject(response, "Invalid or expired JWT token");

        } catch (Exception exception) {

            logger.error("Unexpected JWT filter error", exception);
            response.setStatus(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );
        }
    }

    private void reject(
            HttpServletResponse response,
            String message) throws IOException {

        SecurityContextHolder.clearContext();

        if (!response.isCommitted()) {
            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    message
            );
        }
    }
}
