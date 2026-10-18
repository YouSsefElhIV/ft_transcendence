package com.ft_chess.ft_trans.config.AuthenticationConfig;


import java.util.Arrays;
import java.util.List;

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
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.ft_chess.ft_trans.services.MyUserDetailsService;

import jakarta.servlet.http.HttpServletResponse;
import lombok.AllArgsConstructor;

@Configuration
@EnableWebSecurity
@AllArgsConstructor
public class SecurityConfig {

    private final JwtUtils jwtUtils;
    private final MyUserDetailsService userDetailsService;
    private final SetUpAuthorization setUpAuthorization;
    private final MyOauth2AuthenticationSuccessHandler oauth2SuccessHandler;
    // private final JwtExceptions jwtExceptions;

    @Bean
    public JwtFilter jwtFilter(){
        return new JwtFilter(jwtUtils, userDetailsService);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
        .csrf(c -> c.disable())
        // .cors(co -> co.configurationSource(corsConfigurationSource()))
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth.requestMatchers("/login", "/refresh", 
                                                        "/register/generate-otp", "/register/verify-otp",
                                                        "/register/otp-status", "/forgot/otp-status", "/forgot", 
                                                        "/forgot/verify-otp", "/register/resend-otp", "/forgot/resend-otp", "/error", "/oauth/register").permitAll()
                                            .requestMatchers("/verify").authenticated()
                                            .requestMatchers("/admin/*").hasRole("ADMIN")
                                            .requestMatchers("/reset", "/verify-reset").hasAuthority("RESET_AUTHORITY")
                                            .requestMatchers("/login/generate-otp", "/login/otp-status", "/login/verify-otp", "/login/resend-otp").hasAuthority("2FA_AUTHORITY")
                                            .requestMatchers("/register/setup").access(
                                                (authentication, context) -> setUpAuthorization.noSetup(authentication, context))
                                            .anyRequest().access(
                                                (authentication, context) -> setUpAuthorization.setup(authentication, context)
                                            ))
        .addFilterBefore(jwtFilter(), UsernamePasswordAuthenticationFilter.class)
        .logout(logout -> logout.disable())
        .oauth2Login(oauth -> oauth.successHandler(oauth2SuccessHandler))
        // .exceptionHandling(ex -> ex.authenticationEntryPoint(jwtExceptions))

        .exceptionHandling(exception -> exception // a config to custom handle error in spring security.
        .authenticationEntryPoint( // the place responsible for 401 that why we are exactly using authenticationEntryPoint
            (request, response, authException) -> // these are the parameters that the method uses/need. (method: commence)
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "wrong username or password") // setting the http status as 401, just construction, not returning anything yet.
        ))
        .build();
    }

    //for dev, in prod this whole bean would be removed.
    // @Bean
    // CorsConfigurationSource corsConfigurationSource(){
    //     CorsConfiguration config = new CorsConfiguration();

    //     config.setAllowedOrigins(Arrays.asList("http://localhost:8080", "https://localhost:4343"));
    //     config.setAllowedMethods(Arrays.asList("*"));
    //     config.setAllowedHeaders(List.of("*"));
    //     config.setAllowCredentials(true);

    //     UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    //     source.registerCorsConfiguration("/**", config);
    //     return source;
    // }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration auth) throws Exception{
        return auth.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder(12);
    }
}