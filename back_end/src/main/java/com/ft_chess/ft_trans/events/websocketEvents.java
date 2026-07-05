package com.ft_chess.ft_trans.events;

import java.security.Principal;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Component
public class websocketEvents {
    @EventListener
    public void disconnectEvent(SessionDisconnectEvent disconnect) {
        // System.out.println("Player Disconnecting .... IIIIIIIIIIIIIIIIIIIIIIIIII");

        // Principal user = disconnect.getUser();
        // String sessionid = disconnect.getSessionId();
        // System.out.println(user.getName());
        // System.out.println(sessionid);
    }
}
