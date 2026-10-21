package com.ft_chess.ft_trans.api;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.config.AuthenticationConfig.JwtUtils;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.UserRepo;

import lombok.AllArgsConstructor;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.boot.autoconfigure.security.SecurityProperties.User;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/api")
@AllArgsConstructor
public class ApiControler {
    
    private final UserRepo userRepo;
    private final JwtUtils jwt;


    @PostMapping("/search")
    public ResponseEntity<List<String>> postMethodName(@RequestBody Map<String, String> entity) {
        //TODO: process POST request
        

        String query = entity.getOrDefault("query", "");

        if (query.trim().isEmpty())
            return ResponseEntity.ok(new ArrayList<>());

        String filterQuery = query.trim().replace("%", "");

        if (filterQuery.isEmpty())
            return ResponseEntity.ok(new ArrayList<>());

        List<String> res = userRepo.SearchByUsername(filterQuery);

        return ResponseEntity.ok(res);

        // if (res.isEmpty())


        // return ResponseEntity.status(200).body(res);
    }
    
}
