package com.ft_chess.ft_trans.events;

import java.security.Principal;
import java.security.Timestamp;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.zone.ZoneOffsetTransitionRule.TimeDefinition;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Map;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Iterator;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.redis.core.RedisCallback;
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
    private final StringRedisTemplate redisClient;
    private Map<String, Integer> count = new ConcurrentHashMap<>();
    private Map<String, String> subscriptionId = new HashMap<>();

    public Integer getCount(String destination) {
        return (count.get(destination));
    }

    @EventListener(ApplicationReadyEvent.class)
    public void startup() {

        String OnlineKey = "Online:Players";
        System.out.println("#--------------------------------------------#");
        System.out.println("#---------[ The Server Is Running ]----------#");
        System.out.println("#--------------------------------------------#");

        try {
            List<Games> games = gameRepo.findAllByStatus("PLAYING");
            for (Games game : games) {
                gameRepo.delete(game);
            }
            List<Games> waitingGames = gameRepo.findAllByStatus("WAITING");
            for (Games game : waitingGames) {
                gameRepo.delete(game);
            }
        } catch (Exception e) {

        }

        // redisClient.unlink(OnlineKey);
        redisClient.execute((RedisCallback<Object>) connection -> {
            connection.serverCommands().flushAll();
            return null;
        });
    }

    @EventListener
    public void disconnectEvent(SessionDisconnectEvent disconnect) {
        Principal username = disconnect.getUser();

        if (username == null)
            return;

        String OnlineKey = "Online:Players";
        String hashKey = username.getName();
        String OfflineKey = "Offline:Players";
        String sessionKey = "session:" + hashKey;

        String value = redisClient.opsForValue().get(sessionKey);

        if (value != null) {
            String[] gameInfo = value.split(":");
            String SpctitorKey = "spctatore:" + gameInfo[0] + ":" + gameInfo[1];

            Long count = redisClient.opsForSet().remove(SpctitorKey, hashKey);

            Map<String, String> res = new HashMap<>();

            res.put("status", "spectators");
            res.put("count", count.toString());
            message.convertAndSend("/topic/game/" + gameInfo[0] + "/" + gameInfo[1] + "/status", res);

            redisClient.unlink(sessionKey);

        }

        redisClient.opsForZSet().remove(OnlineKey, hashKey);

        // Counting online players and send it to online players
        Long OnlinePlayers = redisClient.opsForZSet().size(OnlineKey);
        Map<String, Object> count = new HashMap<>();
        count.put("count", OnlinePlayers);
        message.convertAndSend("/topic/online", count);

        // send to spicifec player the user (hashKey) is offline now !
        Map<String, String> res = new HashMap<>();

        res.put("status", "offline");
        message.convertAndSend("/topic/online/" + hashKey, res);

        Users offlineUser = userRepo.findFirstByUsername(hashKey);
        Long userId = offlineUser.getUserId();
        for (String type : List.of("rapid", "blitz", "bullet")) {
            Set<String> members = redisClient.opsForZSet().range("Matchmaking:" + type, 0, -1);
            if (members != null) {
                String uidPrefix = userId.toString() + ":";
                for (String m : members) {
                    if (m.startsWith(uidPrefix)) {
                        redisClient.opsForZSet().remove("Matchmaking:" + type, m);
                        redisClient.opsForHash().delete("Matchmaking:" + type + ":Time", m);
                    }
                }
            }
            redisClient.opsForHash().delete("Matchmaking", userId.toString());
        }

        List<Games> blackPlayerGames = gameRepo.findByBlackIdAndStatus(userId, "PLAYING");
        List<Games> whitePlayerGames = gameRepo.findByWhiteIdAndStatus(userId, "PLAYING");
        if (blackPlayerGames != null && !blackPlayerGames.isEmpty()) {
            Games blackGame = blackPlayerGames.get(0);

            String offlineHashKey = "black:" + blackGame.getGameId() + ":" + blackGame.getGameType();

            redisClient.opsForZSet().addIfAbsent(OfflineKey, offlineHashKey, System.currentTimeMillis());
            res.clear();
            res.put("status", "disconnect");
            res.put("status", "disconnect");
            res.put("username", username.getName());
            res.put("player", "black");
            message.convertAndSend("/topic/game/" + blackGame.getGameType() + "/" + blackGame.getGameId() + "/status",
                    res);
            message.convertAndSend("/topic/game/" + blackGame.getGameType() + "/" + blackGame.getGameId() + "/status",
                    res);
        } else if (whitePlayerGames != null && !whitePlayerGames.isEmpty()) {
            Games whiteGame = whitePlayerGames.get(0);
            String offlineHashKey = "white:" + whiteGame.getGameId() + ":" + whiteGame.getGameType();
            redisClient.opsForZSet().addIfAbsent(OfflineKey, offlineHashKey, System.currentTimeMillis());
            res.clear();
            res.put("status", "disconnect");
            res.put("status", "disconnect");
            res.put("username", username.getName());
            res.put("player", "white");
            message.convertAndSend("/topic/game/" + whiteGame.getGameType() + "/" + whiteGame.getGameId() + "/status",
                    res);
            message.convertAndSend("/topic/game/" + whiteGame.getGameType() + "/" + whiteGame.getGameId() + "/status",
                    res);
        }

        return;

    }

    @EventListener
    public void connectEvent(SessionConnectEvent event) {
        Principal username = event.getUser();
        String OnlineKey = "Online:Players";
        String hashKey = username.getName();
        Long userId = userRepo.findFirstByUsername(hashKey).getUserId();

        String OfflineKey = "Offline:Players";

        // redisClient.opsForZSet().remove(OfflineKey, )

        Users user = userRepo.findFirstByUsername(username.getName());

        if (redisClient.opsForZSet().score(OnlineKey, hashKey) != null) {
            return;
        }

        if (user != null) {

            redisClient.opsForZSet().addIfAbsent(OnlineKey, hashKey, System.currentTimeMillis());

            Long OnlinePlayers = redisClient.opsForZSet().size(OnlineKey);
            Map<String, Object> count = new HashMap<>();
            count.put("count", OnlinePlayers);
            message.convertAndSend("/topic/online", count);

            Map<String, String> res = new HashMap<>();

            res.put("status", "online");
            message.convertAndSend("/topic/online/" + hashKey, res);
        }
        List<Games> blackPlayerGames = gameRepo.findByBlackIdAndStatus(userId, "PLAYING");
        List<Games> whitePlayerGames = gameRepo.findByWhiteIdAndStatus(userId, "PLAYING");
        if (blackPlayerGames != null && !blackPlayerGames.isEmpty()) {
            Map<String, String> res = new HashMap<>();
            Games blackGame = blackPlayerGames.get(0);

            String offlineHashKey = "black:" + blackGame.getGameId() + ":" + blackGame.getGameType();

            redisClient.opsForZSet().remove(OfflineKey, offlineHashKey);
            res.clear();
            res.put("status", "connect");
            res.put("username", username.getName());
            res.put("player", "black");
            message.convertAndSend("/topic/game/" + blackGame.getGameType() + "/" + blackGame.getGameId() + "/status",
                    res);
        } else if (whitePlayerGames != null && !whitePlayerGames.isEmpty()) {
            Map<String, String> res = new HashMap<>();
            Games whiteGame = whitePlayerGames.get(0);
            String offlineHashKey = "white:" + whiteGame.getGameId() + ":" + whiteGame.getGameType();
            redisClient.opsForZSet().remove(OfflineKey, offlineHashKey);
            res.clear();
            res.put("status", "connect");
            res.put("username", username.getName());
            res.put("player", "white");
            message.convertAndSend("/topic/game/" + whiteGame.getGameType() + "/" + whiteGame.getGameId() + "/status",
                    res);
        }
    }

    @EventListener
    public void subscribeEvent(SessionSubscribeEvent event) {

        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal principal = event.getUser();
        String username = principal.getName();
        String destination = accessor.getDestination();
        String specPrefix = "/topic/game/";
        String prefix = "/topic/online";
        String OnlineKey = "Online:Players";

        System.out.println("====>[" + destination + "]");

        if (destination.contains(prefix)) {
            int start = destination.lastIndexOf("/") + 1;
            String hashKey = destination.substring(start, destination.length());
            System.out.println("====>" + hashKey);
            if (hashKey.equals("online")) {
                Long OnlinePlayers = redisClient.opsForZSet().size(OnlineKey);
                Map<String, Object> count = new HashMap<>();
                count.put("count", OnlinePlayers);
                message.convertAndSend("/topic/online", count);

            } else {
                Map<String, String> res = new HashMap<>();
                if (redisClient.opsForZSet().score(OnlineKey, hashKey) != null) {

                    res.put("status", "online");

                } else {
                    res.put("status", "offline");
                }
                message.convertAndSend(destination, res);
            }
        } else if (destination.contains(specPrefix)) { // destination => [/topic/game/{gameType}/{gameId}/move]
            String[] paths = destination.split("/");
            if (paths.length < 6)
                return;
            String gameType = paths[3];
            String gameId = paths[4];

            // I need to check if the destination is playing game to let user to subscribe
            // if not reject it. "for performece !!!!!"

            // I need to check if the destination is playing game to let user to subscribe
            // if not reject it. "for performece !!!!!"
            Map<Object, Object> gameRedis = redisClient.opsForHash().entries("Games:" + gameType + ":" + gameId);
            if (!gameRedis.containsKey("white"))
                return;
            subscriptionId.put(accessor.getSessionId() + ":" + accessor.getSubscriptionId(), destination);

            if ("move".equals(paths[5])) {

                String Wuser = gameRedis.get("white").toString();
                String Buser = gameRedis.get("black").toString();

                if (username.equals(Wuser) || username.equals(Buser))
                    return;
                String SpctitorKey = "spctatore:" + gameType + ":" + gameId;
                redisClient.opsForSet().add(SpctitorKey, username);

                Long count = redisClient.opsForSet().size(SpctitorKey);

                String sessionKey = "session:" + username;
                redisClient.opsForValue().set(sessionKey, gameType + ":" + gameId, Duration.ofMinutes(130));
                Map<String, String> res = new HashMap<>();

                res.put("status", "spectators");
                res.put("count", count.toString());
                message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);

            }
        }

    }

    @EventListener
    public void unsubscribeEvent(SessionUnsubscribeEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());

        String destination = subscriptionId.remove(accessor.getSessionId() + ":" + accessor.getSubscriptionId());

        String specPrefix = "/topic/game/";
        String newDist = accessor.getDestination();
        String username = accessor.getUser().getName();

        System.out.println("===> [" + destination + ":" + newDist + ":" + username + "]");

        if (destination != null && newDist != null) {
            if (newDist.contains(specPrefix)) {
                String[] paths = destination.split("/");
                if (paths.length < 6)
                    return;
                String gameType = paths[3];
                String gameId = paths[4];
                Map<Object, Object> gameRedis = redisClient.opsForHash().entries("Games:" + gameType + ":" + gameId);

                if ("move".equals(paths[5])) {

                    String Wuser = gameRedis.get("white").toString();
                    String Buser = gameRedis.get("black").toString();

                    if (username.equals(Wuser) || username.equals(Buser))
                        return;
                    String SpctitorKey = "spctatore:" + gameType + ":" + gameId;
                    // redisClient.opsForSet().add(SpctitorKey, username);
                    Long count = redisClient.opsForSet().remove(SpctitorKey, username);
                    Map<String, String> res = new HashMap<>();

                    res.put("status", "spectators");
                    res.put("count", count.toString());
                    message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);

                    // String sessionKey = "session:" + username;
                    // redisClient.opsForValue().set(sessionKey, gameType + ":" + gameId,
                    // Duration.ofMinutes(130));

                }

            }

        }
        // count.merge(destination, 1, (oldValue, newValue) -> oldValue - 1);

    }
}
