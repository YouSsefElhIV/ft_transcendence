package com.ft_chess.ft_trans.config;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.services.LoginRecord;
import com.ft_chess.ft_trans.services.MyAuthenticationService;
import com.ft_chess.ft_trans.services.RefreshRecord;
import com.ft_chess.ft_trans.services.RegisterRecord;

import jakarta.validation.Valid;
import lombok.AllArgsConstructor;

@AllArgsConstructor
@RestController
public class MyAuthentication {
    MyAuthenticationService myAuthenticationService;

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@Valid @RequestBody LoginRecord req){
        return myAuthenticationService.login(req);
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@Valid @RequestBody RegisterRecord req){
        return myAuthenticationService.register(req);
    }

    @PostMapping("/logout")
    public String logout(@Valid @RequestBody RefreshRecord req){
        return myAuthenticationService.logout(req);
    }

    @PostMapping("/refresh")
    public ResponseEntity<Map<String, String>> refreshToken(@Valid @RequestBody RefreshRecord req){
        return myAuthenticationService.refreshToken(req);
    }
}
