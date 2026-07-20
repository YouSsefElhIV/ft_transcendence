package com.ft_chess.ft_trans.events;

import java.security.Principal;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Map;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Iterator;

import org.springframework.context.event.EventListener;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;
import org.springframework.web.socket.messaging.SessionSubscribeEvent;
import org.springframework.web.socket.messaging.SessionUnsubscribeEvent;

import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class websocketEvents {

    private final UserRepo userRepo;
    private final GameRepo gameRepo;
    private final SimpMessagingTemplate message;
    private final StringRedisTemplate   redisClient;
    private Map<String, Integer> count = new ConcurrentHashMap<>();
    private Map<String, String> subscriptionId = new HashMap<>();


    public Integer getCount(String destination) {
        return (count.get(destination));
    }

    @EventListener
    public void disconnectEvent(SessionDisconnectEvent disconnect) {
        System.out.println("Player Disconnecting .... IIIIIIIIIIIIIIIIIIIIIIIIII");

        Principal username = disconnect.getUser();
        String sessionid = disconnect.getSessionId();
        System.out.println(username.getName());
        System.out.println(sessionid);


        // for (Map.Entry<String, String> subscribe: subscriptionId.entrySet()) {
        //     String key = subscribe.getKey();
        //     if (key.split(":")[0].equals(disconnect.getSessionId())) {
        //         String destination = subscriptionId.remove(key);
        //         count.merge(destination, 1, (oldvalue, newvalue) -> oldvalue - 1);
        //     }
        // }

        Iterator<Map.Entry<String, String>> it = subscriptionId.entrySet().iterator();

        while (it.hasNext()) {
            Map.Entry<String, String> subscribe = it.next();

            String key = subscribe.getKey();
            if (key.split(":")[0].equals(disconnect.getSessionId())) {
                String destination = subscribe.getValue();
                it.remove();
                count.merge(destination, 1, (oldValue, newValue) -> oldValue - 1);
            }
        }

        Users user = userRepo.findFirstByUsername(username.getName());
        if (user != null) {
            // List<Games> blackGames = gameRepo.findByBlackIdAndStatus(user.getUserId(), "PLAYING");
            List<Games> blackGames = gameRepo.findByBlackId(user.getUserId());
            // List<Games> whiteGames = gameRepo.findByWhiteIdAndStatus(user.getUserId(), "PLAYING");
            List<Games> whiteGames = gameRepo.findByWhiteId(user.getUserId());
            if (blackGames != null && !blackGames.isEmpty()) {
                for (int i = 0; i < blackGames.size(); i++) {
                    Games game = blackGames.get(i);
                    // ("Offline-users", opponent.getUserId().toString(), "30")
                // redisClient.opsForValue().set("Offline:users:" + user.getUserId(), "30");
                    redisClient.opsForHash().put("Offline:users:" + user.getUserId(), game.getGameId() + ":black", "30");

                    Map<String, String> response = new HashMap<>();
                    response.put("status", "disconnect");
                    response.put("player", "black");
                    response.put("time", "30");
                    message.convertAndSend("/topic/game/" + game.getGameId() + "/status", response);
                }
            }
            if (whiteGames != null && !whiteGames.isEmpty()) {
                for (int i = 0; i < whiteGames.size(); i++) {
                    Games game = whiteGames.get(i);
                    // redisClient.opsForValue().set("Offline:users:" + user.getUserId(), "30");
                    redisClient.opsForHash().put("Offline:users:" + user.getUserId(), game.getGameId() + ":white", "30");
                    Map<String, String> response = new HashMap<>();
                    response.put("status", "disconnect");
                    response.put("player", "white");
                    response.put("time", "30");
                    message.convertAndSend("/topic/game/" + game.getGameId() + "/status", response);
                }
            }
        }
    }

    @EventListener
    public void connectEvent(SessionConnectEvent event) {
        Principal username = event.getUser();
        System.out.println(username.getName());

        Users user = userRepo.findFirstByUsername(username.getName());
        if (user != null) {
            // List<Games> blackGames = gameRepo.findByBlackIdAndStatus(user.getUserId(), "PLAYING");
            List<Games> blackGames = gameRepo.findByBlackId(user.getUserId());
            // List<Games> whiteGames = gameRepo.findByWhiteIdAndStatus(user.getUserId(), "PLAYING");
            List<Games> whiteGames = gameRepo.findByWhiteId(user.getUserId());
            if (blackGames != null && !blackGames.isEmpty()) {
                for (int i = 0; i < blackGames.size(); i++) {
                    Games game = blackGames.get(i);
                        // ("Offline-users", opponent.getUserId().toString(), "30")
                    // redisClient.opsForValue().set("Offline:users:" + user.getUserId(), "30");
                    redisClient.opsForHash().delete("Offline:users:" + user.getUserId(), game.getGameId() + ":black");
                    Map<String, String> response = new HashMap<>();
                    response.put("status", "connected");
                    response.put("player", "black");
                    message.convertAndSend("/topic/game/" + game.getGameId() + "/status", response);
                }
            }
            if (whiteGames != null && !whiteGames.isEmpty()) {
                for (int i = 0; i < whiteGames.size(); i++) {
                    Games game = whiteGames.get(i);
                    redisClient.opsForHash().delete("Offline:users:" + user.getUserId(), game.getGameId() + ":white");
                    Map<String, String> response = new HashMap<>();
                    response.put("status", "connected");
                    response.put("player", "white");
                    message.convertAndSend("/topic/game/" + game.getGameId() + "/status", response);
                }
            }
        }
    }


    @EventListener
    public void subscribeEvent(SessionSubscribeEvent event) {
        System.out.println("[[[[[]]]]]]]]]]]]]]]]][[][][][]");
        // System.out.println(event.getSource().toString());
        // System.out.println(event.getMessage().toString());
        // System.out.println(event.getUser().toString());

        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal principal = event.getUser();
        String destination = accessor.getDestination();
        String prefix = "/topic/game/";

        System.out.println(destination);
        System.out.println(accessor.getSubscriptionId());

        List<Games> games = gameRepo.findByStatus("PLAYING");
        if (games == null || games.isEmpty())
            return ;
        for (Games game : games) {
            String blackUser = userRepo.findFirstByUserId(game.getBlackId()).getUsername();
            String whiteUser = userRepo.findFirstByUserId(game.getWhiteId()).getUsername();
            if (destination != null && !destination.isEmpty()) {
                if (destination.contains(prefix + game.getGameId().toString())) {
                    if (!principal.getName().equals(blackUser) && !principal.getName().equals(whiteUser)) {
                        count.merge(destination, 1, Integer::sum);
                        subscriptionId.put(accessor.getSessionId() + ":" + accessor.getSubscriptionId() , destination);
                    }
                }
            }
        }



        // if (destination != null && !destination.isEmpty()) {
        //     count.merge(destination, 1, Integer::sum);
        //     subscriptionId.put(accessor.getSessionId() + ":" + accessor.getSubscriptionId() + ":" + principal.getName() , destination);

            System.out.println("destination => " + destination + " | have => " + count.get(destination) + " user");

            System.out.println("username is ===> " + principal.getName());
        // }

    }

    @EventListener
    public void unsubscribeEvent(SessionUnsubscribeEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());

        System.out.println("[[[[[]]]]]]]] UNSUBSCRIBE ]]]]]]]]][[][][][]");

        System.out.println(accessor.getSubscriptionId());
        String destination = subscriptionId.remove(accessor.getSessionId() + ":" + accessor.getSubscriptionId());

        System.out.println(destination);
        if (destination != null)
            count.merge(destination, 1, (oldValue, newValue) -> oldValue - 1);

        
        System.out.println("[[[[[]]]]]]]] !@#$%^&*() ]]]]]]]]][[][][][]");
    }
}
