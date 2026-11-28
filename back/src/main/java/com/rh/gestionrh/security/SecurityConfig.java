package com.rh.gestionrh.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    @Autowired
    private JwtRequestFilter jwtRequestFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.csrf().disable()
            .authorizeHttpRequests(auth -> auth
                // 1. Publics
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/uploads/**").permitAll()
                .requestMatchers("/api/recrutement/offres").permitAll()

                // 2. Organigramme (tous authentifiés)
                .requestMatchers("/api/groupes/organigramme").authenticated()
                .requestMatchers("/api/utilisateurs/organigramme").authenticated()

                // 3. 🔥 Mutations – endpoints spécifiques (avant la règle générique)
                .requestMatchers("/api/mutations/initiees").authenticated()          // EMPLOYÉ, MANAGER, RH, ADMIN
                .requestMatchers("/api/mutations/toutes").hasAnyRole("ADMIN", "RH") // RH et ADMIN uniquement

                // 4. Groupes (reste)
                .requestMatchers("/api/groupes/**").hasAnyRole("ADMIN", "RH")

                // 5. Recrutement (écriture)
                .requestMatchers("/api/recrutement/offres/**").hasAnyRole("ADMIN", "RH")
                .requestMatchers("/api/recrutement/candidats/**").hasAnyRole("ADMIN", "RH")

                // 6. Messages
                .requestMatchers("/api/messages/**").authenticated()

                // 7. Paie, départs, contrats, santé, dépenses
                .requestMatchers("/api/paie/**").hasAnyRole("ADMIN", "RH")
                .requestMatchers("/api/departs/**").hasAnyRole("ADMIN", "RH")
                .requestMatchers("/api/contrats/**").hasAnyRole("ADMIN", "RH")
                .requestMatchers("/api/sante/**").hasAnyRole("ADMIN", "RH")
                .requestMatchers("/api/depenses-rh/**").hasAnyRole("ADMIN", "RH")

                // 8. Le reste (y compris /api/mutations/** avec les annotations @PreAuthorize)
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        http.addFilterBefore(jwtRequestFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}