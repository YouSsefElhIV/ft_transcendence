// package com.Chess.ChessWeb.controllers;
// import org.springframework.stereotype.Controller;
// import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.PostMapping;
// import org.springframework.web.bind.annotation.RestController;
// import lombok.Data;
// import com.Chess.ChessWeb.services.LoginService;


// @Data
// @Controller
// @RestController
// public class LoginController{

//     private final LoginService service;

//     public LoginController(LoginService service){
//         this.service = service;
//     }

//     @GetMapping("/login")
//     public String login(){
//         return service.login();
//     }

//     @PostMapping("/register")
//     public String register(){
//         return service.register();
//     }
// }
