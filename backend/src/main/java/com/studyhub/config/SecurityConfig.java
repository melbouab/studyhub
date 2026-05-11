package com.studyhub.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * SecurityConfig – single source of truth for CORS + session + auth rules.
 *
 * CHANGES vs the original:
 *  1. Added "Content-Disposition" and "X-Content-Type-Options" to
 *     exposedHeaders so the browser can read them when downloading files.
 *  2. Removed the duplicate logout mapping (Spring already registers
 *     logoutUrl automatically; having it twice can create conflicts).
 *  3. Clarified comments.
 *
 * Everything else (allowedOrigins, allowCredentials, session policy) was
 * already correct in the original – no functional change there.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
            )
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/uploads/**").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .deleteCookies("JSESSIONID")
                .invalidateHttpSession(true)
                .logoutSuccessHandler((req, res, authentication) ->
                        res.setStatus(200))
            );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        // ── Origins ──────────────────────────────────────────────────────────
        config.setAllowedOrigins(List.of("http://localhost:3000"));

        // ── Methods ──────────────────────────────────────────────────────────
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));

        // ── Headers ──────────────────────────────────────────────────────────
        config.setAllowedHeaders(List.of("*"));

        // Expose these so the browser JS can read them from responses
        config.setExposedHeaders(List.of("Content-Disposition", "X-Content-Type-Options"));

        // ── Credentials (JSESSIONID cookie) ──────────────────────────────────
        // CRITICAL: must be true so the browser sends the JSESSIONID cookie on
        // every cross-origin request and the session is maintained.
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration authenticationConfiguration) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }
}
