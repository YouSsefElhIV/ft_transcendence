package com.ft_chess.ft_trans.services;

import java.util.Map;

import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

public class socketHandsheckInterceptor implements HandshakeInterceptor {
    @Override
    public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response, WebSocketHandler wsHandler,
            Map<String, Object> attributes) {

        if (request instanceof ServletServerHttpRequest sRequest) {
            HttpServletRequest req = sRequest.getServletRequest();
            Cookie[] cookies = req.getCookies();
            if (cookies == null)
                return false;
            boolean found = false;
            for (Cookie cookie : cookies) {
                if ("accessToken".equals(cookie.getName())) {
                    attributes.put("accessToken", cookie.getValue());
                    found = true;
                }
            }
            return found;

            // if (cookies != null) {
            //     for (Cookie cookie : cookies) {

            //         if ("accessToken".equals(cookie.getName())) {
            //             String token = cookie.getValue();

            //             attributes.put("accessToken", token);
            //         }
            //     }
            // } else
            //     return (false);
        } else
            return (false);
    }

    @Override
    public void afterHandshake(ServerHttpRequest request, ServerHttpResponse response, WebSocketHandler wsHandler,
            Exception exception) {

    }
}
