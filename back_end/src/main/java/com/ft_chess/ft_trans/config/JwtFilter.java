package com.ft_chess.ft_trans.config;

import java.io.IOException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@AllArgsConstructor
@Slf4j
public class JwtFilter extends OncePerRequestFilter {

    private final String BEARER = "Bearer ";
    private final JwtUtils jwtUtils;
    private final UserDetailsService userDetailsService;
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        String jwt = null;
        if (header != null && header.startsWith(BEARER)){
            jwt = header.substring(BEARER.length());
        }
        try{
            if (jwt != null && jwtUtils.validatToken(jwt)){
                final UserDetails userDetails = userDetailsService.loadUserByUsername(jwtUtils.extractUsername(jwt));
                UsernamePasswordAuthenticationToken autheToken = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(autheToken);
            }
        } catch(Exception e){
            log.error("Caanot authenticate user {" + e + "}");
        }
        filterChain.doFilter(request, response);
    }
    
}
