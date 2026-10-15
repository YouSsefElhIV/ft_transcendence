package com.ft_chess.ft_trans.config;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.filter.OncePerRequestFilter;

import com.ft_chess.ft_trans.services.MyUserDetailsService;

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
    private final MyUserDetailsService userDetailsService;
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        Cookie[] cookies = request.getCookies();
        String jwt = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("accessToken") || c.getName().equals("resetToken") || c.getName().equals("2faToken")){
                    jwt = c.getValue();
                    break;
                }
            }
        }
        try{
            if (jwt != null){
                if (jwtUtils.validatToken(jwt)){
                    final UserDetails userDetails = userDetailsService.loadUserByUserId(jwtUtils.extractUserId(jwt));
                    UsernamePasswordAuthenticationToken autheToken = 
                        new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                    SecurityContextHolder.getContext().setAuthentication(autheToken);
                }else if (jwtUtils.validatResetToken(jwt)){
                    final UserDetails userDetails = userDetailsService.loadUserByUserId(jwtUtils.extractUserId(jwt));
                    UsernamePasswordAuthenticationToken autheToken = 
                        new UsernamePasswordAuthenticationToken(userDetails, null, List.of(new SimpleGrantedAuthority("RESET_AUTHORITY")));
                    SecurityContextHolder.getContext().setAuthentication(autheToken);
                }else if (jwtUtils.validat2FaToken(jwt)){
                    final UserDetails userDetails = userDetailsService.loadUserByUserId(jwtUtils.extractUserId(jwt));
                    UsernamePasswordAuthenticationToken autheToken = 
                        new UsernamePasswordAuthenticationToken(userDetails, null, List.of(new SimpleGrantedAuthority("2FA_AUTHORITY")));
                    SecurityContextHolder.getContext().setAuthentication(autheToken);
                }
            }
        } catch(Exception e){
            log.error("Cannot authenticate user {" + e + "}");
        }
        filterChain.doFilter(request, response);
    }
}
