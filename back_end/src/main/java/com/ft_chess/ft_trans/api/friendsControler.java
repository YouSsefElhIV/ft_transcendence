package com.ft_chess.ft_trans.api;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.config.AuthenticationConfig.JwtUtils;
import com.ft_chess.ft_trans.entities.Friends;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.FriendsRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.nimbusds.oauth2.sdk.http.HTTPResponse;

import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;

import java.net.HttpRetryException;
import java.net.http.HttpResponse;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@AllArgsConstructor
@RestController
@RequestMapping("/api/v1/friends")
public class friendsControler {
    private final JwtUtils jwt;
    private final UserRepo userRepo;
    private final FriendsRepo friendsRepo;
    private final SimpMessagingTemplate message;
    // private fina

    @GetMapping("/{user}")
    @Transactional
    public Map<String, String> getMethodName(@PathVariable String user, @CookieValue("accessToken") String cookie) {
        Map<String, String> res = new HashMap<>();

        if (!jwt.validatToken(cookie)) {
            res.put("status", "unauthorized");

            return res;
        }
        Long senderId = jwt.extractUserId(cookie);

        Users reciver = userRepo.findFirstByUsername(user);
        if (reciver == null) {
            res.put("status", "error");
            return res;
        }
        Long reciverId = reciver.getUserId();
        if (senderId.equals(reciverId)) {
            res.put("status", "error");
            return res;
        }

        Optional<Friends> SenderAndRecieverOptional = friendsRepo.findBySenderIdAndRecieverId(senderId, reciverId);
        if (SenderAndRecieverOptional != null && !SenderAndRecieverOptional.isEmpty()) {

            Friends friends = SenderAndRecieverOptional.get();
            String status = friends.getStatus();
            if ("pending".equals(status)) {
                res.put("status", "pending");
                res.put("sender", "true");
                return res;
            } else {
                res.put("status", "friends");
                return res;
            }
        }
        Optional<Friends> RecieverAndSenderOptional = friendsRepo.findBySenderIdAndRecieverId(reciverId, senderId);
        if (RecieverAndSenderOptional != null && !RecieverAndSenderOptional.isEmpty()) {
            Friends friends = RecieverAndSenderOptional.get();
            String status = friends.getStatus();
            if ("pending".equals(status)) {
                res.put("status", "pending");
                res.put("sender", "false");
                return res;
            } else {
                res.put("status", "friends");
                return res;
            }
        }

        return (res);
    }

    @PostMapping("/action")
    @Transactional
    public ResponseEntity<String> postMethodName(@RequestBody Map<String, String> entity,
            @CookieValue("accessToken") String cookie) {
        String username = entity.get("username");
        String action = entity.get("action");
        if (!jwt.validatToken(cookie)) {
            return ResponseEntity.status(401).body("Not authorized!");
        }
        Long userId = jwt.extractUserId(cookie);
        Users userOne = userRepo.findFirstByUserId(userId);
        Users userTwo = userRepo.findFirstByUsername(username);
        if (userTwo == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }

        if ("remove".equals(action)) {
            Optional<Friends> friendOne = friendsRepo.findBySenderIdAndRecieverId(userId, userTwo.getUserId());
            if (friendOne != null && !friendOne.isEmpty()) {
                friendsRepo.deleteById(friendOne.get().getId());
                Map<String, String> res = new HashMap<>();
                res.put("type", "removeFriend");
                res.put("user", userOne.getUsername());
                message.convertAndSendToUser(username, "/topic/notification", res);
                return ResponseEntity.noContent().build();
            }
            Optional<Friends> friendTwo = friendsRepo.findBySenderIdAndRecieverId(userTwo.getUserId(), userId);
            if (friendTwo != null && !friendTwo.isEmpty()) {
                friendsRepo.deleteById(friendTwo.get().getId());

                Map<String, String> res = new HashMap<>();
                res.put("type", "removeFriend");
                res.put("user", userOne.getUsername());
                message.convertAndSendToUser(username, "/topic/notification", res);
                return ResponseEntity.noContent().build();
            }
            return ResponseEntity.status(404).body("The user is not in your friends");
        } else if ("accept".equals(action)) {
            Optional<Friends> friends = friendsRepo.findBySenderIdAndRecieverIdAndStatus(userTwo.getUserId(), userId,
                    "pending");
            if (friends != null && !friends.isEmpty()) {
                Friends f = friends.get();
                f.setStatus("friends");
                friendsRepo.save(f);
                Map<String, String> res = new HashMap<>();
                res.put("type", "addFriend");
                res.put("user", userOne.getUsername());
                message.convertAndSendToUser(username, "/topic/notification", res);
                return ResponseEntity.status(200).body("Now You're friend with " + username);
            }
            return ResponseEntity.status(404).body("");
        } else if ("reject".equals(action)) {
            Optional<Friends> friends = friendsRepo.findBySenderIdAndRecieverIdAndStatus(userTwo.getUserId(), userId,
                    "pending");
            if (friends != null && !friends.isEmpty()) {
                Friends f = friends.get();
                friendsRepo.delete(f);
                Map<String, String> res = new HashMap<>();
                res.put("type", "rejectFriend");
                res.put("user", userOne.getUsername());
                message.convertAndSendToUser(username, "/topic/notification", res);
                return ResponseEntity.status(200).body("You reject " + username + " his request");
            }
            return ResponseEntity.status(404).body("");
        }
        return ResponseEntity.status(404).body("No action Found");
    }

}
