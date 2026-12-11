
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

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger logger =
            LoggerFactory.getLogger(JwtAuthenticationFilter.class);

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

        String authHeader = request.getHeader("Authorization");

        logger.info("Incoming request: {}", request.getRequestURI());

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {

            logger.warn("Authorization header missing or Bearer token not found");

            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        try {

            String collegePin = jwtService.extractCollegePin(token);

            logger.info("JWT subject extracted: {}", collegePin);

            if (collegePin != null &&
                    SecurityContextHolder.getContext().getAuthentication() == null) {

                User user = userRepository.findById(collegePin)
                        .orElse(null);

                if (user == null) {

                    logger.warn("No user found for extracted college PIN");

                } else if (jwtService.isTokenValid(token, user.getCollegePin())) {

                    SimpleGrantedAuthority authority =
                            new SimpleGrantedAuthority("ROLE_" + user.getRole());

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

                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);

                    logger.info("JWT authentication successful for PIN: {}",
                            collegePin);

                } else {

                    logger.warn("JWT token validation returned false");
                }
            }

        } catch (JwtException | IllegalArgumentException exception) {

            logger.error("JWT authentication failed: {}",
                    exception.getMessage());

            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }
}
