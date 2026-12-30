
package in.vk.security;

import java.io.IOException;


import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserDetailsService userDetailsService) {

        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        final String authHeader =
                request.getHeader("Authorization");

        // Step 1: Check Authorization header
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {

            System.out.println("JWT DEBUG: Authorization header missing");

            filterChain.doFilter(request, response);
            return;
        }

        // Step 2: Extract JWT token
        String token = authHeader.substring(7);

        try {

            System.out.println("========== JWT DEBUG ==========");

            // Step 3: Extract email
            String email = jwtService.extractEmail(token);

            System.out.println("Email from Token: " + email);

            // Step 4: Check existing authentication
            if (email != null &&
                    SecurityContextHolder.getContext().getAuthentication() == null) {

                // Step 5: Load user from database
                UserDetails userDetails =
                        userDetailsService.loadUserByUsername(email);

                System.out.println("Database User: " + userDetails.getUsername());

                // Step 6: Validate token
                boolean valid =
                        jwtService.isTokenValid(token, userDetails.getUsername());

                System.out.println("Token Valid: " + valid);

                if (valid && userDetails.isEnabled()) {

                  

                    // Step 7: Create authentication object
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails,
                                    null,
                                    userDetails.getAuthorities()
                            );

                    authentication.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request)
                    );

                    // Step 8: Set authentication in SecurityContext
                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);

                    System.out.println("Authentication Successful!");

                } else {
                    System.out.println(
                        "Token Validation Failed or Account Disabled!"
                    );

                    SecurityContextHolder.clearContext();
                }
            }

        } catch (Exception ex) {

            System.out.println("JWT ERROR: " + ex.getClass().getSimpleName()
                    + " - " + ex.getMessage());

            SecurityContextHolder.clearContext();
        }

        // Step 9: Continue filter chain
        filterChain.doFilter(request, response);
    }
}
