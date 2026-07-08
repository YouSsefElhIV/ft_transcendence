package com.ft_chess.ft_trans.services;

import java.net.Authenticator;
import java.util.List;

import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import com.ft_chess.ft_trans.config.JwtUtils;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class webSocketGard implements ChannelInterceptor {
    
    private final MyUserDetailsService userDetailsService;
    private final JwtUtils jwt;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (accessor != null) {
            // System.out.println(accessor.getCommand());
            // System.out.println(accessor);
            // System.out.println();
            if (StompCommand.CONNECT.equals(accessor.getCommand())) {

                // List<String> authHeader = accessor.getNativeHeader("Cookie");
                // System.out.println(accessor.getUser());

                String token = (String) accessor.getSessionAttributes().get("accessToken");
                if (token != null && !token.isEmpty()) {

                    // System.out.println(token);
                    if (token.startsWith("Bearer "))
                        token = token.substring(7);
                    if (jwt.validatToken(token)) {
                        // System.out.println("Token Has been vlidati !!!!!@@@@@#####");
                        // System.out.println(jwt.extractUsername(token));
                        String username = jwt.extractUsername(token);
                        UserDetails user = userDetailsService.loadUserByUsername(username);
                        Authentication  auth = new UsernamePasswordAuthenticationToken(user,
                                null, user.getAuthorities());
                        accessor.setUser(auth);
                    }
                    else
                        throw new MessagingException("Invalid or expired JWT token!");
                }
                else
                    throw new MessagingException("You need Authorization header in CONNECT command !!!!");
            }
        }

        return message;
    }
}
