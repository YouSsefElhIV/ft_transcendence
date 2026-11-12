package com.ft_chess.ft_trans.api;

import com.ft_chess.ft_trans.exceptions.GlobalExceptioonHandler;
import com.ft_chess.ft_trans.repositories.ChatRepo;
import com.ft_chess.ft_trans.exceptions.GlobalExceptioonHandler;
import com.ft_chess.ft_trans.repositories.ChatRepo;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.FriendsRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.MoveRepository;
import com.ft_chess.ft_trans.repositories.NotificationRepo;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.cfg.MapperBuilder;
import com.ft_chess.ft_trans.config.AuthenticationConfig.JwtUtils;
import com.ft_chess.ft_trans.entities.Chat;
import com.ft_chess.ft_trans.entities.Chat;
import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.Friends;
import com.ft_chess.ft_trans.entities.Friends;
import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Moves;
import com.ft_chess.ft_trans.entities.Notification;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.services.AdminService;

import jakarta.websocket.server.PathParam;
import jakarta.websocket.server.PathParam;
import lombok.AllArgsConstructor;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Optional;

import org.apache.commons.lang3.ObjectUtils.Null;
// import org.springframework.boot.autoconfigure.data.web.SpringDataWebProperties.Pageable;
import org.springframework.data.domain.Pageable;
// import org.springframework.data.domain.PageRequest;
// import org.springframework.boot.autoconfigure.data.web.SpringDataWebProperties.Pageable;
import org.springframework.data.domain.Pageable;
// import org.springframework.data.domain.PageRequest;
import org.springframework.boot.autoconfigure.security.SecurityProperties.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@AllArgsConstructor
@RestController
@RequestMapping("/api/v1/")
public class ApiControler {

    private final GlobalExceptioonHandler globalExceptioonHandler;
    private final ChatRepo chatRepo;
    private final GlobalExceptioonHandler globalExceptioonHandler;
    private final ChatRepo chatRepo;
    private final FriendsRepo friendsRepo;
    private final GameRepo gameRepo;
    private final EloRepo eloRepo;
    private final NotificationRepo notificationRepo;
    private final UserRepo userRepo;
    private final JwtUtils jwt;
    private final StringRedisTemplate redis;
    private final MoveRepository moveRepo;
    private final AdminService adminService;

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
            return ResponseEntity.status(400).body("Something is Wrong in your Request");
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

    @GetMapping("/user")
    public Object getMethodName(@CookieValue("accessToken") String cookie) {

        try {
            Long userId = jwt.extractUserId(cookie);

            String OnlineKey = "Online:Players";

            Users user = userRepo.findFirstByUserId(userId);

            String username = user.getUsername();
            String image = user.getImage();
            Elo rapid = eloRepo.findByKeyPlayerIdAndKeyRatingType(userId, "rapid")
                    .orElseThrow(() -> new Exception("No elo in Rapid"));
            Elo bullet = eloRepo.findByKeyPlayerIdAndKeyRatingType(userId, "bullet")
                    .orElseThrow(() -> new Exception("No elo in Bullet"));
            Elo blitz = eloRepo.findByKeyPlayerIdAndKeyRatingType(userId, "blitz")
                    .orElseThrow(() -> new Exception("No elo in Blitz"));
            List<Games> allBlackGames = gameRepo.findByBlackId(userId);
            List<Games> allWhiteGames = gameRepo.findByWhiteId(userId);
            String matchMaking = null;

            ResponseEntity<?> leaderBoard = adminService.getUsers(0, 5, "username", null, "DESC");

            // if (redis.opsForZSet().score("Matchmaking:rapid", userId.toString()) != null)
            // matchMaking = "rapid";
            // else if (redis.opsForZSet().score("Matchmaking:bullet", userId.toString()) !=
            // null)
            // matchMaking = "bullet";
            // else if (redis.opsForZSet().score("Matchmaking:blitz", userId.toString()) !=
            // null)
            // matchMaking = "blitz";

            // List<Elo> leaderBord = eloRepo.findAllOrderByRatingValue();
            // List<Map<String, Object>> leaderBordList = new ArrayList<>();

            // if (leaderBord != null && !leaderBord.isEmpty()) {
            // int i = 0;
            // for (Elo board : leaderBord) {
            // if (i >= 5)
            // break ;
            // Map<String, Object> one = new HashMap<>();
            // Users user1 = userRepo.findFirstByUserId(board.getKey().getPlayerId());
            // one.put("user", user1.getUsername());
            // one.put("rating", board.getRatingValue());
            // leaderBordList.add(one);
            // i++;
            // }
            // int i = 0;
            // for (Elo board : leaderBord) {
            // if (i >= 5)
            // break ;
            // Map<String, Object> one = new HashMap<>();
            // Users user1 = userRepo.findFirstByUserId(board.getKey().getPlayerId());
            // one.put("user", user1.getUsername());
            // one.put("rating", board.getRatingValue());
            // leaderBordList.add(one);
            // i++;
            // }
            // }

            for (String mode : List.of("rapid", "bullet", "blitz")) {
                if (redis.opsForZSet().score("Matchmaking:" + mode, userId.toString()) != null) {
                    matchMaking = mode;
                    break;
                }
            }

            // Start fitching some random games to watch it !!!!!!!

            List<Games> allPlayingGames = gameRepo.findAllByStatus("PLAYING");
            Long OnlinePlayers = redis.opsForZSet().size(OnlineKey);
            List<Map<String, Object>> randomGames = new ArrayList<>();
            if (allPlayingGames != null && !allPlayingGames.isEmpty()) {
                int i = 0;
                for (Games playedGame : allPlayingGames) {
                    if (i >= 4)
                        break;
                    // List<Moves> moves =
                    // moveRepo.findByGameIdOrderByMoveId(playedGame.getGameId());
                        break;
                    // List<Moves> moves =
                    // moveRepo.findByGameIdOrderByMoveId(playedGame.getGameId());
                    // if (moves != null && !moves.isEmpty()) {

                    // }
                    Map<String, Object> game = new HashMap<>();
                    game.put("id", playedGame.getGameId());
                    game.put("type", playedGame.getGameType());
                    // game.put("fen", )
                    randomGames.add(game);
                    i++;
                }
            }

            Map<String, Object> res = new HashMap<>();

            res.put("username", username);
            res.put("image", image);
            res.put("rapid", String.valueOf(rapid.getRatingValue()));
            res.put("bullet", String.valueOf(bullet.getRatingValue()));
            res.put("blitz", String.valueOf(blitz.getRatingValue()));
            res.put("totalGames", String.valueOf(allBlackGames.size() + allWhiteGames.size()));
            res.put("matchMaking", matchMaking);
            res.put("playedGames", randomGames);
            res.put("online", OnlinePlayers);
            res.put("leader", leaderBoard.getBody());

            return ResponseEntity.ok(res);
        } catch (Exception e) {
            return ResponseEntity.notFound();
        }
    }

    @GetMapping("/messages")
    public Object getMessages(@CookieValue("accessToken") String cookie,
            @RequestParam(defaultValue = "0") Integer page) {
        try {
            Long userId = jwt.extractUserId(cookie);

            int pageN = Math.max(page, 0);

            Pageable pageable = PageRequest.of(pageN, 15);
            Page<Friends> allChat = friendsRepo.findAllFriendsForUser(userId, pageable);
            if (allChat != null && !allChat.isEmpty()) {

                List<Map<String, Object>> list = new ArrayList<>();

                for (Friends chat : allChat) {
                    Map<String, Object> object = new HashMap<>();

                    Long id = chat.getId();
                    Optional<Chat> chatOrders = chatRepo.findFirstByRoomIdAndTypeOrderByTimeDesc(id, "friends");
                    String lastMessage = "No Messages";
                    String time = null;
                    Long friendId = chat.getSenderId().equals(userId) ? chat.getRecieverId() : chat.getSenderId();
                    boolean block = chat.getStatus().equals("block");
                    if (chatOrders != null && !chatOrders.isEmpty() && chatOrders.isPresent()) {
                        Chat lastChat = chatOrders.get();
                        lastMessage = lastChat.getMessage();
                        time = lastChat.getTime().toString();
                    }

                    // now I need to test this in front end and see the result ??????

                    object.put("id", id);
                    object.put("message", lastMessage);
                    object.put("time", time);
                    Users friend = userRepo.findFirstByUserId(friendId);
                    object.put("image", friend != null ? friend.getImage() : null);
                    object.put("username", friend != null ? friend.getUsername() : "Unknown");
                    object.put("black", block);

                    list.add(object);
                }
                Map<String, Object> result = new HashMap<>();
                result.put("data", list);
                result.put("isLast", allChat.isLast());

                return ResponseEntity.ok().body(result);

            }

            return ResponseEntity.noContent().build();
        } catch (Exception e) {

            return ResponseEntity.badRequest().build();

        }

    }

    @GetMapping("/messages/{id}")
    public Object getMethodName(@RequestParam(defaultValue = "0") Integer page, @PathVariable Long id,
            @CookieValue("accessToken") String cookie) {

        try {
            Long userid = jwt.extractUserId(cookie);
            Integer pageN = page >= 0 ? page : 0;
            if (id < 0)
                throw new Exception("No valid id");

            PageRequest pageable = PageRequest.of(pageN, 15);

            Page<Chat> chats = chatRepo.findPrivateChatsForUser(id, userid, "friends", pageable);

            List<Map<String, Object>> add = new ArrayList<>();

            if (chats != null && !chats.isEmpty()) {
                for (Chat chat : chats) {
                    Map<String, Object> newChat = new HashMap<>();
                    Users sender = userRepo.findFirstByUserId(chat.getSenderId());
                    Users resever = userRepo.findFirstByUserId(chat.getReceiverId());
                    newChat.put("senderId", chat.getSenderId());
                    newChat.put("sender", sender.getUsername());
                    newChat.put("senderImage", sender.getImage());
                    newChat.put("receiverId", resever.getUserId());
                    newChat.put("receiver", resever.getUsername());
                    newChat.put("receiverImage", resever.getImage());
                    newChat.put("time", chat.getTime());
                    newChat.put("message", chat.getMessage());
                    add.add(newChat);
                }
                Map<String, Object> res = new HashMap<>();

                res.put("messages", add);
                res.put("isLast", chats.isLast());
                return ResponseEntity.ok().body(res);
            }

        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }

        return new String();
    }

}
