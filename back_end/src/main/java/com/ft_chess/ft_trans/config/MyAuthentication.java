package com.ft_chess.ft_trans.config;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.services.LoginRecord;
import com.ft_chess.ft_trans.services.MyAuthenticationService;
import com.ft_chess.ft_trans.services.RegisterRecord;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;

@AllArgsConstructor
@RestController
public class MyAuthentication {
    MyAuthenticationService myAuthenticationService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRecord req){
        return myAuthenticationService.login(req);
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@Valid @RequestBody RegisterRecord req){
        return myAuthenticationService.register(req);
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request){
        return myAuthenticationService.logout(request);
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refreshToken(HttpServletRequest request){
        return myAuthenticationService.refreshToken(request);
    }
}
