package com.ft_chess.ft_trans.controllers;

import org.aspectj.bridge.Message;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import com.ft_chess.ft_trans.DTO.Moves;

@Controller
public class WebSocketController {

    private final SimpMessagingTemplate message;

    @Autowired
    public WebSocketController(SimpMessagingTemplate msg) {
        this.message = msg;
    }

    @MessageMapping("/game")
    public void handlerGame(Moves msg) {
        System.out.println(msg);
        message.convertAndSend("/topic/game", msg);
        System.out.println("data send it to /topic/game => " + msg.getGameID() + " " + msg.getMoveFrom() + " => " + msg.getMoveTo());
        System.out.println("from player Colore => " + msg.getPlayerColor());
    }
    
}
