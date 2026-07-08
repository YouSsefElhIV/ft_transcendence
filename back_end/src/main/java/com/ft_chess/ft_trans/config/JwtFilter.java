package com.ft_chess.ft_trans.config;

import java.io.IOException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.filter.OncePerRequestFilter;


import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@AllArgsConstructor
@Slf4j
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtils jwtUtils;
    private final UserDetailsService userDetailsService;
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        Cookie[] cookies = request.getCookies();
        String jwt = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("accessToken")){
                    jwt = c.getValue();
                    break;
                }
            }
        }
        try{
            if (jwt != null && jwtUtils.validatToken(jwt)){
                final UserDetails userDetails = userDetailsService.loadUserByUsername(jwtUtils.extractUsername(jwt));
                UsernamePasswordAuthenticationToken autheToken = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(autheToken);
            }
        } catch(Exception e){
            log.error("Cannot authenticate user {" + e + "}");
        }
        filterChain.doFilter(request, response);
    }
}
