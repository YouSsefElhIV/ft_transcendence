package com.ft_chess.ft_trans.config.AuthenticationConfig;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import com.ft_chess.ft_trans.services.MyUserDetails;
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
        String twoFaToken = null;
        String resetToken = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("accessToken")){
                    jwt = c.getValue();
                }
                else if (c.getName().equals("resetToken")){
                    resetToken = c.getValue();
                }
                else if (c.getName().equals("2faToken")){
                    twoFaToken = c.getValue();
                }
            }
        }
        try{
            if (jwt != null && jwtUtils.validatToken(jwt)){
                final MyUserDetails userDetails = userDetailsService.loadUserByUserId(jwtUtils.extractUserId(jwt));

                if (!userDetails.isEnabled() || !userDetails.isAccountNonLocked()){
                    response.sendError(403, "Account blocked");
                    return;
                }

                UsernamePasswordAuthenticationToken autheToken = 
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(autheToken);
            }else if (resetToken!= null && jwtUtils.validatResetToken(resetToken)){
                final MyUserDetails userDetails = userDetailsService.loadUserByUserId(jwtUtils.extractUserId(resetToken));

                if (!userDetails.isEnabled() || !userDetails.isAccountNonLocked()){
                    response.sendError(403, "Account blocked");
                    return;
                }

                UsernamePasswordAuthenticationToken autheToken = 
                new UsernamePasswordAuthenticationToken(userDetails, null, List.of(new SimpleGrantedAuthority("RESET_AUTHORITY")));
                SecurityContextHolder.getContext().setAuthentication(autheToken);
            }else if (twoFaToken != null && jwtUtils.validat2FaToken(twoFaToken)){
                final MyUserDetails userDetails = userDetailsService.loadUserByUserId(jwtUtils.extractUserId(twoFaToken));

                if (!userDetails.isEnabled() || !userDetails.isAccountNonLocked()){
                    response.sendError(403, "Account blocked");
                    return;
                }

                UsernamePasswordAuthenticationToken autheToken = 
                    new UsernamePasswordAuthenticationToken(userDetails, null, List.of(new SimpleGrantedAuthority("2FA_AUTHORITY")));
                SecurityContextHolder.getContext().setAuthentication(autheToken);
            }
        } catch(Exception e){
            log.error("Cannot authenticate user {" + e + "}");
        }
        filterChain.doFilter(request, response);
    }
}
