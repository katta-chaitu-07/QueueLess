
package com.queueless.backend.security;

import java.io.IOException;
import java.util.List;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.queueless.backend.entity.User;
import com.queueless.backend.repository.UserRepository;

import io.jsonwebtoken.JwtException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger logger =
            LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private static final List<String> ALLOWED_ROLES =
            List.of("STUDENT", "STAFF", "ADMIN");

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository) {

        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    // Skip JWT validation for public authentication endpoints.
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {

        String path = request.getServletPath();

        return path.equals("/api/auth/login")
                || path.equals("/api/auth/register");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        // Continue if no Bearer token is provided.
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7).trim();

        if (token.isEmpty()) {
            reject(response, "Empty JWT token");
            return;
        }

        try {

            // Extract student PIN from JWT.
            String collegePin = jwtService.extractCollegePin(token);

            // Find authenticated user.
            User user = userRepository.findById(collegePin)
                    .orElse(null);

            if (user == null) {
                reject(response, "User not found");
                return;
            }

            // Validate JWT.
            if (!jwtService.isTokenValid(
                    token,
                    user.getCollegePin())) {

                reject(response, "Invalid or expired JWT token");
                return;
            }

            // Validate role.
            String role = user.getRole();

            if (role == null || !ALLOWED_ROLES.contains(role)) {
                reject(response, "Invalid user role");
                return;
            }

            // Create authentication with User as principal.
            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            user,
                            null,
                            List.of(
                                    new org.springframework.security.core.authority.SimpleGrantedAuthority(
                                            "ROLE_" + role
                                    )
                            )
                    );

            SecurityContextHolder.getContext()
                    .setAuthentication(authentication);

            logger.debug(
                    "Authenticated user with role: {}",
                    role
            );

        } catch (JwtException | IllegalArgumentException exception) {

            logger.warn(
                    "JWT validation failed: {}",
                    exception.getMessage()
            );

            reject(response, "Invalid or expired JWT token");
            return;

        } catch (Exception exception) {

            SecurityContextHolder.clearContext();

            logger.error(
                    "Unexpected error during JWT authentication",
                    exception
            );

            response.setStatus(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR
            );

            response.setContentType("application/json");

            response.getWriter().write(
                    "{\"message\":\"Authentication processing failed\"}"
            );

            return;
        }

        // Important: Continue outside the authentication try-catch.
        filterChain.doFilter(request, response);
    }

    private void reject(
            HttpServletResponse response,
            String message) throws IOException {

        SecurityContextHolder.clearContext();

        response.setStatus(
                HttpServletResponse.SC_UNAUTHORIZED
        );

        response.setContentType("application/json");

        response.getWriter().write(
                "{\"message\":\"" + message + "\"}"
        );
    }
}
