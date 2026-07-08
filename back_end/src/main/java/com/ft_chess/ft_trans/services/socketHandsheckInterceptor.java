package com.ft_chess.ft_trans.services;

import java.util.Map;

import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

// I need to understand this part more !!!!!!!

public class socketHandsheckInterceptor implements HandshakeInterceptor{
    @Override
    public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response, WebSocketHandler wsHandler, Map<String, Object> attributes) {

        if (request instanceof ServletServerHttpRequest sRequest) {
            HttpServletRequest req = sRequest.getServletRequest();
            Cookie[] cookies = req.getCookies();

            if (cookies != null) {
                for (Cookie cookie : cookies) {

                    if ("accessToken".equals(cookie.getName())) {
                        String token = cookie.getValue();

                        attributes.put("accessToken", token);
                    }
                }
            }
        }
        // System.out.println(request.getHeaders().getCoo);
        // System.out.println(response.getHeaders());
        // System.out.println(wsHandler.);
        return true;
    }

    @Override
    public void afterHandshake(ServerHttpRequest request, ServerHttpResponse response, WebSocketHandler wsHandler, Exception exception) {
        // System.out.println(response);
    }
}
