package com.ft_chess.ft_trans.controllers;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@Controller
public class test {
    private SimpMessagingTemplate template;

    public test(SimpMessagingTemplate tmp) {
        this.template = tmp;
    }

    @GetMapping("/test")
    public void test() {
        String msg = "[ Hi from /test endpoint to test the doc !!!!";
        template.convertAndSend("/topic/game", msg);
    }
    
}
