package com.ft_chess.ft_trans.api;

import com.ft_chess.ft_trans.repositories.NotificationRepo;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.config.AuthenticationConfig.JwtUtils;
import com.ft_chess.ft_trans.entities.Notification;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.UserRepo;

import lombok.AllArgsConstructor;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.boot.autoconfigure.security.SecurityProperties.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@AllArgsConstructor
@RestController
@RequestMapping("/api")
public class ApiControler {

    private final NotificationRepo notificationRepo;
    private final UserRepo userRepo;
    private final JwtUtils jwt;

    @PostMapping("/search")
    public ResponseEntity<List<String>> postMethodName(@RequestBody Map<String, String> entity) {
        // TODO: process POST request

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

    @GetMapping("/notification")
    public ResponseEntity<?> getNotification(@CookieValue("accessToken") String cookie,
            @RequestParam(defaultValue = "0") Integer size) {

        if (!jwt.validatToken(cookie)) {
            return ResponseEntity.status(401).body("Pls login to access this page");
        }

        if (size >= Integer.MAX_VALUE)
            return  ResponseEntity.status(400).body("Something is Wrong in your Request");
        if (size < 0) {
            size = Math.abs(size);
        }

        Long userId = jwt.extractUserId(cookie);
        PageRequest page = PageRequest.of(size, 10);

        Page<Notification> allNot = notificationRepo.findByPlayerIdOrderById(userId, page);
        List<Map<String, String>> notification = new ArrayList<>();

        if (allNot != null && !allNot.isEmpty()) {
            for (Notification not : allNot) {
                Map<String, String> add = new HashMap<>();

                String message = not.getMessage();
                String type = not.getType();
                String time = not.getTime().toString();
                String isRead = not.getIsRead() ? "true" : "false";
                String user = not.getSender();
                add.put("message", message);
                add.put("type", type);
                add.put("time", time);
                add.put("isRead", isRead);
                add.put("sender", user);

                notification.add(add);
                not.setIsRead(true);
                notificationRepo.save(not);
            }
        }
        Map<String, Object> res = new HashMap<>();


        res.put("isLast", allNot.isLast());
        res.put("notification", notification);
        return ResponseEntity.ok(res);
    }

}
