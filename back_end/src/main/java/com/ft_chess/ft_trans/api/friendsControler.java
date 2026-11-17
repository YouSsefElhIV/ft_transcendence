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
            if ("block".equals(status) && friends.getWhoBlock() != null) {
                res.put("status", "block");
                if (friends.getWhoBlock().equals(senderId))
                    res.put("sender", "true");
                else
                    res.put("sender", "false");
                return res;
            } else if ("pending".equals(status)) {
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
            if ("block".equals(status) && friends.getWhoBlock() != null) {
                res.put("status", "block");
                if (friends.getWhoBlock().equals(senderId))
                    res.put("sender", "true");
                else
                    res.put("sender", "false");
                return res;
            } else if ("pending".equals(status)) {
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
        Optional<Friends> FriendsBlock = friendsRepo.findFriendsBySenderIdAndRecieverId(userId,
                    userTwo.getUserId(), "block");
        if (FriendsBlock != null && FriendsBlock.isPresent() && !FriendsBlock.isEmpty()) {
            Friends friends = FriendsBlock.get();
            if (friends.getWhoBlock() != null && userId.equals(friends.getWhoBlock())) {
                if ("unblock".equals(action)) {
                    if (friends.getStatus().equals("block")) {
                    if (friends.getWhoBlock().equals(userId))
                        friends.setStatus("friends");
                    else
                        return ResponseEntity.status(401).body("Your not blocked this friends !");
                } else {
                    return ResponseEntity.badRequest().body("This friend is not blocked !");
                }

                friendsRepo.save(friends);
                Map<String, String> res = new HashMap<>();
                res.put("type", "unblock");
                res.put("user", userOne.getUsername());
                message.convertAndSendToUser(username, "/topic/notification", res);
                return ResponseEntity.status(200).body("You unblocked " + username);
                }
            }
        }

        if ("remove".equals(action)) {
            Optional<Friends> friendOne = friendsRepo.findFriendsBySenderIdAndRecieverId(userId,
                    userTwo.getUserId(), "friends");

            if (friendOne.isPresent()) {
                friendsRepo.deleteById(friendOne.get().getId());
                Map<String, String> res = new HashMap<>();
                res.put("type", "removeFriend");
                res.put("user", userOne.getUsername());
                message.convertAndSendToUser(username, "/topic/notification", res);
                return ResponseEntity.noContent().build();
            }
            return ResponseEntity.status(404).body("The user is not in your friends");
        } else if ("accept".equals(action)) {
            Optional<Friends> friends = friendsRepo.findFriendsBySenderIdAndRecieverId(userTwo.getUserId(),
                    userId,
                    "pending");
            if (friends.isPresent()) {
                Friends f = friends.get();
                if (f.getRecieverId().equals(userId)) {
                    f.setStatus("friends");
                    friendsRepo.save(f);
                    Map<String, String> res = new HashMap<>();
                    res.put("type", "addFriend");
                    res.put("user", userOne.getUsername());
                    message.convertAndSendToUser(username, "/topic/notification", res);
                    return ResponseEntity.status(200).body("Now You're friend with " + username);
                } else {
                    Map<String, String> res = new HashMap<>();
                    res.put("type", "unauthorized");
                    res.put("user", userOne.getUsername());
                    message.convertAndSendToUser(username, "/topic/notification", res);
                    return ResponseEntity.status(401).body("You're unauthorized");
                }
            }
            return ResponseEntity.status(404).body("The user is not in your friends");
        } else if ("reject".equals(action)) {
            Optional<Friends> friends = friendsRepo.findFriendsBySenderIdAndRecieverId(userTwo.getUserId(),
                    userId,
                    "pending");
            if (friends.isPresent()) {
                Friends f = friends.get();
                if (f.getRecieverId().equals(userId)) {
                    friendsRepo.delete(f);
                    Map<String, String> res = new HashMap<>();
                    res.put("type", "rejectFriend");
                    res.put("user", userOne.getUsername());
                    message.convertAndSendToUser(username, "/topic/notification", res);
                    return ResponseEntity.status(200).body("You reject " + username + " his request");
                } else {
                    Map<String, String> res = new HashMap<>();
                    res.put("type", "unauthorized");
                    res.put("user", userOne.getUsername());
                    message.convertAndSendToUser(username, "/topic/notification", res);
                    return ResponseEntity.status(401).body("You're unauthorized");
                }
            }
            return ResponseEntity.status(404).body("The user is not in your friends");
        } else if ("block".equals(action)) {
            Optional<Friends> friends = friendsRepo.findFriendsBySenderIdAndRecieverId(userTwo.getUserId(), userId,
                    "friends");
            if (friends.isPresent()) {
                Friends f = friends.get();
                if (f.getStatus().equals("friends")) {
                    f.setStatus("block");
                    f.setWhoBlock(userId);
                } else {
                    return ResponseEntity.badRequest().body("This friend is alerdy blocked !");
                }

                friendsRepo.save(f);

                Map<String, String> res = new HashMap<>();
                res.put("type", "Block");
                res.put("user", userOne.getUsername());
                message.convertAndSendToUser(username, "/topic/notification", res);
                return ResponseEntity.status(200).body("You blocked " + username);
            } else
                return ResponseEntity.status(404).body("The user is not in your friends");
        } else if ("unblock".equals(action)) {
            Optional<Friends> friends = friendsRepo.findFriendsBySenderIdAndRecieverId(userTwo.getUserId(), userId,
                    "block");
            if (friends.isPresent()) {
                Friends f = friends.get();
                if (f.getStatus().equals("block")) {
                    if (f.getWhoBlock().equals(userId))
                        f.setStatus("friends");
                    else
                        return ResponseEntity.status(401).body("Your not blocked this friends !");
                } else {
                    return ResponseEntity.badRequest().body("This friend is not blocked !");
                }

                friendsRepo.save(f);
                Map<String, String> res = new HashMap<>();
                res.put("type", "unblock");
                res.put("user", userOne.getUsername());
                message.convertAndSendToUser(username, "/topic/notification", res);
                return ResponseEntity.status(200).body("You unblocked " + username);
            } else
                return ResponseEntity.status(404).body("The user is not in your friends");
        }
        return ResponseEntity.status(404).body("No action Found");
        // } catch (Exception e) {
        // return ResponseEntity.status(401).body("You're not authorized to do any
        // actions in this friends");
        // }
    }

}
