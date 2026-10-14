package com.ft_chess.ft_trans.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import org.springframework.web.socket.server.HandshakeInterceptor;

import com.ft_chess.ft_trans.services.socketHandsheckInterceptor;
import com.ft_chess.ft_trans.services.webSocketGard;

import lombok.RequiredArgsConstructor;

@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final webSocketGard gard;
    // private final scheduleConfig schedule;

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // registry.addEndpoint("/ws").withSockJS();
        registry.addEndpoint("/ws").setAllowedOriginPatterns("*").addInterceptors(new socketHandsheckInterceptor());
        // registry.addEndpoint("/ss")
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // registry.enableSimpleBroker("/topic", "/queue").setHeartbeatValue(new long[]{10000, 10000}).setTaskScheduler(schedule.messageBrokerScheduler());
        registry.enableSimpleBroker("/topic", "/queue");
        // registry.enableSimpleBroker("/topic", "/queue");
        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/private");
    }


    @Override
    public void configureClientInboundChannel(ChannelRegistration registeration) {
        registeration.interceptors(gard);
    }
    
}
