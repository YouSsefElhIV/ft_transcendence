package com.ft_chess.ft_trans.api;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.config.AuthenticationConfig.JwtUtils;
import com.ft_chess.ft_trans.entities.Friends;
import com.ft_chess.ft_trans.entities.Notification;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.FriendsRepo;
import com.ft_chess.ft_trans.repositories.NotificationRepo;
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
import org.springframework.data.redis.core.StringRedisTemplate;

@AllArgsConstructor
@RestController
@RequestMapping("/api/v1/friends")
public class friendsControler {
    private final JwtUtils jwt;
    private final UserRepo userRepo;
    private final FriendsRepo friendsRepo;
    private final SimpMessagingTemplate message;
    private final NotificationRepo notificationRepo;
    private final StringRedisTemplate redis;
    // private fina

    @GetMapping("/{user}")
    @Transactional
    public Map<String, String> getUsers(@PathVariable String user, @CookieValue("accessToken") String cookie) {
        Map<String, String> res = new HashMap<>();

        if (!jwt.validatToken(cookie)) {
            res.put("status", "unauthorized");

            return res;
        }
        Long senderId = jwt.extractUserId(cookie);

        Users reciver = userRepo.findFirstByUsername(user);
        Users sender = userRepo.findFirstByUserId(senderId);
        if (reciver == null || sender == null) {
            res.put("type", "Error");
            res.put("message", "Something is Wrong in your request!.");
            return res;
        }
        Long reciverId = reciver.getUserId();
        if (senderId.equals(reciverId)) {
            res.put("type", "Error");
            res.put("message", "Something is Wrong in your request!.");
            return res;
        }

        String RapidHashKey = "Match:rapid";
        String BulletHashKey = "Match:bullet";
        String BlitzHashKey = "Match:blitz";

        Object RapidUser = redis.opsForHash().get(RapidHashKey, sender.getUsername());
        Object BulletUser = redis.opsForHash().get(BulletHashKey, sender.getUsername());
        Object BlitzUser = redis.opsForHash().get(BlitzHashKey, sender.getUsername());
        if (RapidUser != null) {
            String User = RapidUser.toString();
            if (User.equals(user)) {
                res.put("Type", "rapid");
            }
        }
        if (BulletUser != null) {
            String User = BulletUser.toString();
            if (User.equals(user)) {
                res.put("Type", "bullet");
            }
        }
        if (BlitzUser != null) {
            String User = BlitzUser.toString();
            if (User.equals(user)) {
                res.put("Type", "blitz");
            }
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
        if (userTwo.getUserId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("You can't be friends with yourself!");
        }
        Optional<Friends> FriendsBlock = friendsRepo.findFriendsBySenderIdAndRecieverId(userId,
                userTwo.getUserId(), "block");
        if (FriendsBlock.isPresent()) {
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

                    Notification newNotification = new Notification();

                    newNotification.setPlayerId(userId);
                    newNotification.setIsRead(false);
                    newNotification.setMessage("You have unblocked " + username + ".");
                    newNotification.setType("else");
                    newNotification.setSender(username);
                    notificationRepo.save(newNotification);

                    friendsRepo.save(friends);
                    Map<String, String> res = new HashMap<>();
                    res.put("type", "unblock");
                    res.put("message", "You have unblocked " + username + ".");
                    message.convertAndSendToUser(userOne.getUsername(), "/topic/notification", res);
                    return ResponseEntity.status(200).body("You unblocked " + username);
                } else {

                    Map<String, String> res = new HashMap<>();
                    res.put("type", "Error");
                    // res.put("user", userOne.getUsername());
                    res.put("message", "You need to unblocked " + username + " to do any acction with it.");
                    message.convertAndSendToUser(userOne.getUsername(), "/topic/notification", res);
                    return ResponseEntity.badRequest().body("You need to unblocked " + username + " to do any acction with it.");
                }
            }
            return ResponseEntity.badRequest().build();
        }

        if ("remove".equals(action)) {
            Optional<Friends> friendOne = friendsRepo.findFriendsBySenderIdAndRecieverId(userId,
                    userTwo.getUserId(), "friends");

            if (friendOne.isPresent()) {
                friendsRepo.deleteById(friendOne.get().getId());
                Notification newNotification = new Notification();

                newNotification.setPlayerId(userId);
                newNotification.setIsRead(false);
                newNotification.setMessage("You have remove " + username + " from your friends.");
                newNotification.setType("else");
                newNotification.setSender(username);
                notificationRepo.save(newNotification);

                Notification newNotificationTow = new Notification();

                newNotificationTow.setPlayerId(userTwo.getUserId());
                newNotificationTow.setIsRead(false);
                newNotificationTow.setMessage(userOne.getUsername() + " removed you from his friends list.");
                newNotificationTow.setType("else");
                newNotificationTow.setSender(userOne.getUsername());
                notificationRepo.save(newNotificationTow);

                Map<String, String> res = new HashMap<>();
                res.put("type", "removeFriend");
                res.put("message", "You have remove " + username + " from your friends.");
                message.convertAndSendToUser(userOne.getUsername(), "/topic/notification", res);

                res.remove("message");
                res.put("message", userOne.getUsername() + " removed you from his friends list.");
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

                    Notification newNotification = new Notification();

                    newNotification.setPlayerId(userId);
                    newNotification.setIsRead(false);
                    newNotification.setMessage("You accept a friend request from " + username + ".");
                    newNotification.setType("else");
                    newNotification.setSender(username);
                    notificationRepo.save(newNotification);

                    Map<String, String> res = new HashMap<>();
                    res.put("type", "addFriend");
                    res.put("message", "You accept a friend request from " + username);
                    message.convertAndSendToUser(userOne.getUsername(), "/topic/notification", res);

                    Notification newNotificationTwo = new Notification();

                    newNotificationTwo.setPlayerId(userTwo.getUserId());
                    newNotificationTwo.setIsRead(false);
                    newNotificationTwo.setMessage(userOne.getUsername() + " accept your request.");
                    newNotificationTwo.setType("else");
                    newNotificationTwo.setSender(userOne.getUsername());
                    notificationRepo.save(newNotificationTwo);

                    res.remove("message");
                    res.put("message", userOne.getUsername() + " accept your request.");
                    message.convertAndSendToUser(username, "/topic/notification", res);

                    return ResponseEntity.status(200).body("Now You're friend with " + username);
                } else {
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "Error");
                    res.put("message", "You're unauthorized");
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

                    Notification newNotification = new Notification();

                    newNotification.setPlayerId(userId);
                    newNotification.setIsRead(false);
                    newNotification.setMessage("You reject a friend request from " + username + ".");
                    newNotification.setType("else");
                    newNotification.setSender(username);
                    notificationRepo.save(newNotification);

                    Map<String, String> res = new HashMap<>();
                    res.put("type", "rejectFriend");
                    res.put("message", "You reject a friend request from " + username + ".");
                    message.convertAndSendToUser(userOne.getUsername(), "/topic/notification", res);

                    Notification newNotificationTwo = new Notification();

                    newNotificationTwo.setPlayerId(userTwo.getUserId());
                    newNotificationTwo.setIsRead(false);
                    newNotificationTwo.setMessage(userOne.getUsername() + " reject your request.");
                    newNotificationTwo.setType("else");
                    newNotificationTwo.setSender(userOne.getUsername());
                    notificationRepo.save(newNotificationTwo);

                    res.remove("message");
                    res.put("message", userOne.getUsername() + " reject your request.");
                    message.convertAndSendToUser(username, "/topic/notification", res);

                    return ResponseEntity.status(200).body("You reject " + username + " his request");
                } else {
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "Error");
                    res.put("message", "You're unauthorized");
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

                Notification newNotification = new Notification();

                newNotification.setPlayerId(userId);
                newNotification.setIsRead(false);
                newNotification.setMessage("You have blocked " + username + ".");
                newNotification.setType("else");
                newNotification.setSender(username);
                notificationRepo.save(newNotification);

                Map<String, String> res = new HashMap<>();
                res.put("type", "Block");
                res.put("message", "You have blocked " + username + ".");
                message.convertAndSendToUser(userOne.getUsername(), "/topic/notification", res);
                return ResponseEntity.status(200).body("You blocked " + username);
            } else
                return ResponseEntity.status(404).body("The user is not in your friends");
        } 
        // else if ("unblock".equals(action)) {
        //     Optional<Friends> friends = friendsRepo.findFriendsBySenderIdAndRecieverId(userTwo.getUserId(), userId,
        //             "block");
        //     if (friends.isPresent()) {
        //         Friends f = friends.get();
        //         if (f.getStatus().equals("block")) {
        //             if (f.getWhoBlock().equals(userId))
        //                 f.setStatus("friends");
        //             else
        //                 return ResponseEntity.status(401).body("Your not blocked this friends !");
        //         } else {
        //             return ResponseEntity.badRequest().body("This friend is not blocked !");
        //         }

        //         friendsRepo.save(f);
        //         Map<String, String> res = new HashMap<>();
        //         res.put("type", "unblock");
        //         res.put("user", userOne.getUsername());
        //         message.convertAndSendToUser(username, "/topic/notification", res);
        //         return ResponseEntity.status(200).body("You unblocked " + username);
        //     } else
        //         return ResponseEntity.status(404).body("The user is not in your friends");
        // }
        return ResponseEntity.status(404).body("No action Found");
        // } catch (Exception e) {
        // return ResponseEntity.status(401).body("You're not authorized to do any
        // actions in this friends");
        // }
    }

}
