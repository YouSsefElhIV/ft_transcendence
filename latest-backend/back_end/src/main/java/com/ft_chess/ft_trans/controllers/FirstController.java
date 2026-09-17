package com.ft_chess.ft_trans.controllers;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class FirstController {

    @GetMapping("/")
    public String hello(){
        return ("Hello and welcome to the website Mr." + SecurityContextHolder.getContext().getAuthentication().getName());
    }
}