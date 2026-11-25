package com.ft_chess.ft_trans.controllers;

import java.nio.file.OpenOption;
import java.security.Principal;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

import org.springframework.boot.autoconfigure.security.SecurityProperties.User;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import com.ft_chess.ft_trans.DTO.MovesData;
import com.ft_chess.ft_trans.config.RedissonConfig;
import com.ft_chess.ft_trans.entities.Chat;
import com.ft_chess.ft_trans.entities.Friends;
import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Notification;
import com.ft_chess.ft_trans.entities.Player;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.ChatRepo;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.FriendsRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.NotificationRepo;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.services.GameService;
import com.ft_chess.ft_trans.services.RatingService;
import com.ft_chess.ft_trans.services.chessRules;
import com.github.bhlangonijr.chesslib.Side;
import com.modernmt.text.profanity.ProfanityFilter;
import org.redisson.api.RedissonClient;
import org.redisson.api.RLock;

import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;

@Controller
@AllArgsConstructor
public class WebSocketController {

    private final SimpMessagingTemplate message;
    private final PlayerRepo playerRepo;
    private final UserRepo userRepo;
    private final GameRepo gameRepo;
    private final StringRedisTemplate redis;
    private final EloRepo eloRepo;
    private final chessRules chess;
    private final ChatRepo chatRepo;
    private final RatingService ratingService;
    private final GameService gameService;
    private final FriendsRepo friendsRepo;
    private final NotificationRepo notiRepo;
    private final RedissonClient redissonClient;
    // private final

    // WebSocketController(MoveRepository moveRepository) {
    // this.moveRepository = moveRepository;
    // }

    @MessageMapping("/game/{gameType}/{gameId}/move")
    // @Transactional
    public void handlerGame(MovesData msg, Principal principal, @DestinationVariable String gameId,
            @DestinationVariable String gameType) {

        // I need to check time because it reset to 10 min in front end before the furst
        // move

        String GameKey = "Games:" + gameType + ":" + gameId;
        String MoveKey = "Moves:" + gameType + ":" + gameId;
        RLock lock = redissonClient.getLock("Lock:" + gameType + ":" + gameId);
        boolean acquired = false;
        try {
            acquired = lock.tryLock(500, TimeUnit.MILLISECONDS);
            if (!acquired) {

                Map<String, String> res = Map.of("status", "RETRY", "message", "Move rejected, try again");
                message.convertAndSendToUser(principal.getName(),
                        "/topic/notification", res);
                return;
            }
            if (!redis.opsForHash().hasKey(GameKey, "white")) {
                Map<String, String> response = new HashMap<>();
                response.put("status", "Not acceptable");
                response.put("massage", "No game found");
                message.convertAndSendToUser(principal.getName(), "/topic/notification",
                        response);
                return;
            }
            try {

                Map<Object, Object> gameRedis = redis.opsForHash().entries(GameKey);
                Map<Object, Object> moveRedis = redis.opsForHash().entries(MoveKey);
                String fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
                if (msg.getMoveFrom() == null || msg.getMoveTo() == null ||
                        !msg.getMoveFrom().matches("[a-h][1-8]") ||
                        !msg.getMoveTo().matches("[a-h][1-8]"))
                    return;

                if (moveRedis.get("FEN") != null) {
                    fen = moveRedis.get("FEN").toString();
                }
                Long blackId = Long.valueOf(gameRedis.get("blackId").toString());
                Long whiteId = Long.valueOf(gameRedis.get("whiteId").toString());

                if (chess.checkMove(msg.getMoveTo(), msg.getMoveFrom(), msg.getPromotion(), fen)) {

                    Map<String, String> moveData = chess.getData(msg.getMoveTo(), msg.getMoveFrom(), msg.getPromotion(),
                            fen);
                    String turn = moveData.get("turn");
                    String symbole = "none".equals(moveData.get("piece")) ? null : moveData.get("piece");
                    Long prevBTime = moveRedis.containsKey("blackTime")
                            ? Long.parseLong(moveRedis.get("blackTime").toString())
                            : Long.parseLong(gameRedis.get("blackTime").toString());
                    Long prevWTime = moveRedis.containsKey("whiteTime")
                            ? Long.parseLong(moveRedis.get("whiteTime").toString())
                            : Long.parseLong(gameRedis.get("whiteTime").toString());

                    long btime = 600000;
                    long wtime = 600000;
                    long timenow = 0;
                    if (moveRedis.containsKey("time")) {
                        Long lastMove = Long.parseLong(moveRedis.get("time").toString());
                        timenow = System.currentTimeMillis() - lastMove;
                    } else {
                        timenow = Duration
                                .between(LocalDateTime.parse(gameRedis.get("gameTime").toString()), LocalDateTime.now())
                                .toMillis();
                    }

                    msg.setSan(moveData.get("san"));
                    msg.setUci(moveData.get("uci"));

                    if (!moveData.get("piece").equals("none"))
                        msg.setEffect("capture");
                    if (msg.getPromotion() != null)
                        msg.setEffect("promotion");

                    if (moveData.get("san").equals("O-O") || moveData.get("san").equals("O-O-O"))
                        msg.setEffect("castle");

                    if (moveData.get("san").contains("+")) {
                        msg.setEffect("check");
                    }

                    if ("white".equals(turn)) {
                        Object w = redis.opsForHash().get(GameKey, "white");
                        if (w != null && !w.equals(principal.getName())) {
                            throw new IllegalStateException("Wait for opponent");
                        }
                        msg.setTurn("w");

                        wtime = Math.max(0, prevWTime - timenow);
                        btime = prevBTime;

                        // adding time if the player have addition time
                        if (wtime <= 0) {

                            Map<String, Object> res = new HashMap<>();
                            Games game = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId), "PLAYING").orElse(null);
                            if (game == null)
                                return;
                            ratingService.WinnerRating(blackId, whiteId,
                                    Long.valueOf(gameId), "black", gameType, gameRedis);
                            if (game != null) {

                                game.setStatus("FINISHED");
                                game.setResult("black win");
                                game.setMessage("Clock frozen. Black emerges victorious.");

                                game.setWhiteTime((long) 0);
                                game.setBlackTime(prevBTime);
                                res.put("message", "Clock frozen. Black emerges victorious.");
                                res.put("btime", prevBTime);
                                res.put("wtime", wtime);
                                res.put("status", "FINISHED");
                                res.put("id", game.getGameId().toString());
                                res.put("winner", gameRedis.get("black").toString());

                                message.convertAndSend(
                                        "/topic/game/" + game.getGameType() + "/" + game.getGameId() + "/status",
                                        res);
                                gameRepo.save(game);

                                redis.unlink(GameKey);
                                redis.unlink(MoveKey);
                                redis.unlink(MoveKey + ":SAN");
                                redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
                            }
                            return;
                        }

                        if (gameRedis.get("addTime") != null) {
                            wtime = wtime + Long.parseLong(gameRedis.get("addTime").toString());
                        }

                        if (symbole != null) {
                            String newPiece = moveRedis.containsKey("whiteCapture")
                                    ? moveRedis.get("whiteCapture") + ":" + symbole
                                    : symbole;
                            // redis.opsForHash().put(MoveKey, "whiteCapture", newPiece);
                            moveRedis.put("whiteCapture", newPiece);
                            msg.setWhiteCapture(symbole);
                        }
                    } else {
                        Object b = redis.opsForHash().get(GameKey, "black");
                        if (b != null && !gameRedis.get("black").equals(principal.getName())) {
                            throw new IllegalStateException("Wait for opponent");
                        }
                        msg.setTurn("b");

                        btime = Math.max(0, prevBTime - timenow);
                        wtime = prevWTime;

                        if (btime <= 0) {

                            Map<String, Object> res = new HashMap<>();
                            Games game = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId), "PLAYING").orElse(null);
                            if (game == null)
                                return;
                            ratingService.WinnerRating(whiteId, blackId,
                                    Long.valueOf(gameId), "white", gameType, gameRedis);
                            if (game != null) {

                                game.setStatus("FINISHED");
                                game.setResult("white win");
                                game.setMessage("Time depleted. White wins.");

                                game.setWhiteTime(wtime);
                                game.setBlackTime(btime);
                                res.put("message", "Time depleted. White wins.");
                                res.put("btime", btime);
                                res.put("wtime", wtime);
                                res.put("status", "FINISHED");
                                res.put("id", game.getGameId().toString());
                                res.put("winner", gameRedis.get("white").toString());

                                message.convertAndSend(
                                        "/topic/game/" + game.getGameType() + "/" + game.getGameId() + "/status",
                                        res);
                                gameRepo.save(game);

                                redis.unlink(GameKey);
                                redis.unlink(MoveKey);
                                redis.unlink(MoveKey + ":SAN");
                                redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
                            }
                            return;
                        }

                        // adding time if the player have addition time

                        if (gameRedis.get("addTime") != null) {
                            btime = btime + Long.parseLong(gameRedis.get("addTime").toString());
                        }

                        if (symbole != null) {
                            String newPiece = moveRedis.containsKey("blackCapture")
                                    ? moveRedis.get("blackCapture") + ":" + symbole
                                    : symbole;
                            moveRedis.put("blackCapture", newPiece);
                            msg.setBlackCapture(symbole);
                        }
                    }

                    msg.setBlackTime(String.valueOf(btime));
                    msg.setWhiteTime(String.valueOf(wtime));

                    msg.setNewfen(moveData.get("fen"));

                    moveRedis.put("time", String.valueOf(System.currentTimeMillis()));
                    moveRedis.put("from", moveData.get("from"));
                    moveRedis.put("to", moveData.get("to"));
                    moveRedis.put("whiteTime", String.valueOf(wtime));
                    moveRedis.put("blackTime", String.valueOf(btime));
                    moveRedis.put("FEN", moveData.get("fen"));
                    moveRedis.put("SAN", moveData.get("san"));
                    moveRedis.put("turn", turn);

                    redis.opsForHash().putAll(MoveKey, moveRedis);
                    List<String> MoveHistory = redis.opsForList().range(MoveKey + ":SAN", 0, -1);

                    Side t = "white".equals(turn) ? Side.WHITE : Side.BLACK;
                    String newFen = moveData.get("fen");
                    boolean isEnd = chess.isCheckMate(newFen) || chess.isDraw(newFen, MoveHistory, moveData.get("san"))
                            || chess.isStaleMate(newFen);

                    message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/move", msg);
                    gameService.saveGame(Long.parseLong(gameId), gameType, moveData.get("fen"), t, gameRedis,
                            moveData.get("san"));
                    gameService.saveGameMove(Long.parseLong(gameId), gameType, symbole, moveData, moveRedis, gameRedis);

                    if (!isEnd) {
                        Map<String, String> res = new HashMap<>();
                        res.put("status", "PLAYING");
                        message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);
                    }
                    return;

                }
            } finally {
                // if (lockId.equals(redis.opsForValue().get("Lock:" + gameId)))
                // redis.unlink("Lock:" + gameId);
            }
            Map<String, String> response = new HashMap<>();
            response.put("status", "Not acceptable");
            response.put("massage", "Invalid Move");
            message.convertAndSendToUser(principal.getName(), "/topic/notification", response);
            return;
        } catch (Exception e) {
            // I need to filt this with spicifec message then send it to user !
            message.convertAndSendToUser(principal.getName(), "/topic/notification",
                    Map.of("status", "Error", "message", "Something is Wrong happend !"));
        } finally {
            if (acquired && lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }

    @MessageMapping("/game/{gameType}/{gameId}/draw")
    @Transactional
    public void draw(Map<String, String> msg, Principal principal, @DestinationVariable String gameId,
            @DestinationVariable String gameType) {
        String username = principal.getName();

        // List<Games> games = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId),
        // "PLAYING");

        String GameKey = "Games:" + gameType + ":" + gameId;
        Object drawAllow = redis.opsForHash().get(GameKey, "draw");
        String MoveKey = "Moves:" + gameType + ":" + gameId;
        String MoveHistoryKey = MoveKey + ":SAN";
        String lockKey = "Lock:" + gameType + ":" + gameId;

        RLock lock = redissonClient.getLock(lockKey);
        boolean acquired = false;

        Users user = userRepo.findFirstByUsername(username);
        if (user == null)
            return;

        try {
            acquired = lock.tryLock(500, TimeUnit.MILLISECONDS);
            if (Boolean.FALSE.equals(acquired)) {

                Map<String, String> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "Server is Busy!");
                message.convertAndSendToUser(user.getUsername(), "/topic/notification", res);
                return ;
            }
            Games game = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId), "PLAYING").orElse(null);
            if (game == null) {
                // message.convertAndSendToUser(username, "This game is not playing");
                return;
            }
            boolean isBlack = game.getBlackId().equals(user.getUserId());
            boolean isWhite = game.getWhiteId().equals(user.getUserId());
            if (!isBlack && !isWhite) {
                // sendUserError(username, "You're not a player in this game");
                return;
            }
            if (drawAllow != null) {
                System.out.println("====> " + drawAllow);
                if ("yes".equals(drawAllow)) {
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "reject");
                    res.put("message", "draw is not allowed anymore in this game !");
                    message.convertAndSendToUser(username, "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    return;
                }
            }

            if ("draw".equals(msg.get("status"))) {
                if (redis.hasKey(GameKey + ":draw")) {
                    Object userRaw = redis.opsForHash().get(GameKey + ":draw", "username");
                    if (userRaw != null) {
                        String redisUser = userRaw.toString();
                        if (redisUser.equals(username))
                            return;
                    }
                    redis.unlink(GameKey + ":draw");
                }

                redis.opsForHash().put(GameKey + ":draw", "username", username);
                redis.expire(GameKey + ":draw", Duration.ofSeconds(60));
            }

            if (!redis.hasKey(GameKey) || !redis.hasKey(MoveKey) || !redis.hasKey(MoveHistoryKey))
                return;
            Map<Object, Object> gameRedis = redis.opsForHash().entries(GameKey);

            String status = msg.get("status");

            if (game.getBlackId().equals(user.getUserId())) {
                Users opponent = userRepo.findFirstByUserId(game.getWhiteId());

                if (status.equals("accept") && redis.hasKey(GameKey + ":draw")) {
                    Map<Object, Object> moveRedis = redis.opsForHash().entries(MoveKey);
                    long btime = 600000;
                    long wtime = 600000;
                    long timenow = 0;
                    if (moveRedis.containsKey("time")) {
                        Long lastMove = Long.parseLong(moveRedis.get("time").toString());
                        timenow = System.currentTimeMillis() - lastMove;
                    } else {
                        timenow = Duration
                                .between(LocalDateTime.parse(gameRedis.get("gameTime").toString()), LocalDateTime.now())
                                .toMillis();
                    }
                    Long prevBTime = moveRedis.containsKey("blackTime")
                            ? Long.parseLong(moveRedis.get("blackTime").toString())
                            : Long.parseLong(gameRedis.get("blackTime").toString());
                    Long prevWTime = moveRedis.containsKey("whiteTime")
                            ? Long.parseLong(moveRedis.get("whiteTime").toString())
                            : Long.parseLong(gameRedis.get("whiteTime").toString());

                    Object turnObject = moveRedis.get("turn");
                    if (turnObject != null) {
                        String turn = turnObject.toString();
                        if ("white".equals(turn)) {
                            btime = Math.max(0, prevBTime - timenow);
                            wtime = prevWTime;
                        } else {
                            wtime = Math.max(0, prevWTime - timenow);
                            btime = prevBTime;
                        }
                    } else {
                        wtime = Math.max(0, prevWTime - timenow);
                        btime = prevBTime;
                    }

                    game.setBlackTime(btime);
                    game.setWhiteTime(wtime);

                    String sender = redis.opsForHash().get(GameKey + ":draw", "username").toString();
                    if (username.equals(sender))
                        return;
                    Long whiteId = Long.parseLong(gameRedis.get("whiteId").toString());
                    Long blackId = Long.parseLong(gameRedis.get("blackId").toString());

                    Map<String, String> res = new HashMap<>();

                    game.setResult("draw");
                    game.setStatus("FINISHED");
                    game.setMessage("Mutual peace. The match is a draw.");

                    res.put("status", "DRAW");

                    res.put("btime", String.valueOf(btime));
                    res.put("wtime", String.valueOf(wtime));

                    ratingService.DrawRating(whiteId, blackId,
                            Long.parseLong(gameId), gameType, gameRedis);
                    res.put("message", "Mutual peace. The match is a draw.");

                    message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);
                    gameRepo.save(game);
                    redis.unlink(GameKey);
                    redis.unlink(MoveKey);
                    redis.unlink(MoveHistoryKey);
                    redis.unlink(GameKey + ":draw");
                    redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
                    return;
                }

                if (status.equals("reject")) {
                    String all = msg.get("all");

                    if ("yes".equals(all)) {
                        redis.opsForHash().put(GameKey, "draw", all);
                    }

                    Map<String, String> res = new HashMap<>();
                    res.put("status", "reject");
                    message.convertAndSendToUser(opponent.getUsername(),
                            "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    return;
                }

                else {
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "draw");
                    message.convertAndSendToUser(opponent.getUsername(),
                            "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    res.remove("status");
                    res.put("status", "info");
                    res.put("message", "The draw offer has been send it!");
                    message.convertAndSendToUser(username, "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    return;
                }
            } else if (game.getWhiteId().equals(user.getUserId())) {
                Users opponent = userRepo.findFirstByUserId(game.getBlackId());

                if (status.equals("accept") && redis.hasKey(GameKey + ":draw")) {
                    Map<Object, Object> moveRedis = redis.opsForHash().entries(MoveKey);
                    long btime = 600000;
                    long wtime = 600000;
                    long timenow = 0;
                    if (moveRedis.containsKey("time")) {
                        Long lastMove = Long.parseLong(moveRedis.get("time").toString());
                        timenow = System.currentTimeMillis() - lastMove;
                    } else {
                        timenow = Duration
                                .between(LocalDateTime.parse(gameRedis.get("gameTime").toString()), LocalDateTime.now())
                                .toMillis();
                    }
                    Long prevBTime = moveRedis.containsKey("blackTime")
                            ? Long.parseLong(moveRedis.get("blackTime").toString())
                            : Long.parseLong(gameRedis.get("blackTime").toString());
                    Long prevWTime = moveRedis.containsKey("whiteTime")
                            ? Long.parseLong(moveRedis.get("whiteTime").toString())
                            : Long.parseLong(gameRedis.get("whiteTime").toString());

                    Object turnObject = moveRedis.get("turn");
                    if (turnObject != null) {
                        String turn = turnObject.toString();
                        if ("white".equals(turn)) {
                            btime = Math.max(0, prevBTime - timenow);
                            wtime = prevWTime;
                        } else {
                            wtime = Math.max(0, prevWTime - timenow);
                            btime = prevBTime;
                        }
                    } else {
                        wtime = Math.max(0, prevWTime - timenow);
                        btime = prevBTime;
                    }

                    game.setBlackTime(btime);
                    game.setWhiteTime(wtime);
                    String sender = redis.opsForHash().get(GameKey + ":draw", "username").toString();
                    if (username.equals(sender))
                        return;
                    Long whiteId = Long.parseLong(gameRedis.get("whiteId").toString());
                    Long blackId = Long.parseLong(gameRedis.get("blackId").toString());

                    Map<String, String> res = new HashMap<>();

                    game.setResult("draw");
                    game.setStatus("FINISHED");
                    game.setMessage("Mutual peace. The match is a draw.");

                    res.put("status", "DRAW");

                    ratingService.DrawRating(whiteId, blackId,
                            Long.parseLong(gameId), gameType, gameRedis);
                    res.put("message", "Mutual peace. The match is a draw.");

                    res.put("btime", String.valueOf(btime));
                    res.put("wtime", String.valueOf(wtime));

                    message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);
                    gameRepo.save(game);
                    redis.unlink(GameKey);
                    redis.unlink(MoveKey);
                    redis.unlink(MoveHistoryKey);
                    redis.unlink(GameKey + ":draw");
                    redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
                    return;
                }

                if (status.equals("reject")) {
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "reject");
                    message.convertAndSendToUser(opponent.getUsername(),
                            "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    return;
                }

                else if (status.equals("draw")) {
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "draw");
                    message.convertAndSendToUser(opponent.getUsername(),
                            "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    res.remove("status");
                    res.put("status", "info");
                    res.put("message", "The draw offer has been send it!");
                    message.convertAndSendToUser(username, "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    return;
                }
            } else {
                message.convertAndSendToUser(username, "/topic/game/" + gameType + "/" + gameId + "/status",
                        "Not allowed");
                return;
            }
        } catch (Exception e) {
            e.printStackTrace();
        } finally {
            if (acquired && lock.isHeldByCurrentThread())
                lock.unlock();
        }

        // }
    }

    @MessageMapping("/game/{gameType}/{gameId}/chat")
    @Transactional
    public void gameChat(Map<String, String> msg, @DestinationVariable String gameId, Principal principal,
            @DestinationVariable String gameType) {
        String username = principal.getName();
        Long userId = userRepo.findFirstByUsername(username).getUserId();
        String destination = "/topic/game/" + gameType + "/" + gameId + "/chat";

        String GameKey = "Games:" + gameType + ":" + gameId;
        String messag = msg.get("message");
        if (messag != null && messag.length() > 50)
            return;
        if (!redis.hasKey(GameKey))
            return;

        ProfanityFilter filter = new ProfanityFilter();

        Map<String, String> data = new HashMap<>();

        if (redis.opsForValue().get("Users:report:" + username) != null) {
            Long numWorning = Long.parseLong(redis.opsForValue().get("Users:report:" + username));
            if (numWorning + 1 >= 3) {
                data.put("status", "BANNED");
                data.put("message", "You have been bannd for sending message in this game");
                message.convertAndSendToUser(username, "/topic/game/" + gameType + "/" + gameId + "/status", data);


                return;
            }
        }

        if (filter.test("en", msg.get("message"))) {
            if (redis.opsForValue().get("Users:report:" + username) != null) {
                Long numWorning = Long.parseLong(redis.opsForValue().get("Users:report:" + username));
                redis.opsForValue().set("Users:report:" + username, String.valueOf(numWorning + 1));
                if (numWorning + 1 >= 3) {
                    data.put("status", "BANNED");
                    data.put("message", "You have been bannd for sending message in this game");
                    message.convertAndSendToUser(username, "/topic/game/" + gameType + "/" + gameId + "/status", data);
                    return;
                }
            } else {
                redis.opsForValue().set("Users:report:" + username, String.valueOf(1));
            }
            data.put("status", "BLOCK");
            data.put("message", "Your message containe a bad word !");
            message.convertAndSendToUser(username, "/topic/game/" + gameType + "/" + gameId + "/status", data);
            return;
        }
        Chat chat = new Chat();

        chat.setMessage(msg.get("message"));
        chat.setRoomId(Long.parseLong(gameId));
        chat.setSenderId(userRepo.findFirstByUsername(username).getUserId());

        Long whiteId = Long.parseLong(redis.opsForHash().get("Games:" + gameType + ":" + gameId, "whiteId").toString());
        Long blackId = Long.parseLong(redis.opsForHash().get("Games:" + gameType + ":" + gameId, "blackId").toString());
        if (whiteId.equals(userId) || blackId.equals(userId)) {
            chat.setType("game");
        } else {
            chat.setType("spectators");
            destination = "/topic/game/" + gameType + "/" + gameId + "/chat/spectators";
        }

        chatRepo.save(chat);

        data.put("username", username);
        data.put("message", msg.get("message"));
        // data.put("time", LocalDateTime.now().format(format).toString());
        data.put("time", LocalDateTime.now().toString());
        message.convertAndSend(destination, data);
        return;
    }

    @MessageMapping("/matchmaking/join")
    public void join(Principal principal, Map<String, Object> msg) {
        String username = principal.getName();
        String type = msg.get("gameType").toString();
        String hashKey = "Match:" + type;

        Object desUser = redis.opsForHash().get(hashKey, username);
        if (desUser != null) {
            Map<String, Object> res = new HashMap<>();
            res.put("status", "Error");
            res.put("message", "You're sending a challange to " + desUser.toString() + ", pls cancel it !");
            message.convertAndSendToUser(username, "/topic/notification", res);
        }

        if (!"rapid".equals(type) && !"blitz".equals(type) && !"bullet".equals(type) && !"custom".equals(type))
            return;

        Player player = playerRepo.findByPlayerId(
                userRepo.findFirstByUsername(username).getUserId()).orElseThrow();
        Long userId = player.getPlayerId();

        List<Games> isBlackPlaying = gameRepo.findAllPlayingGameByPlayerId(userId);
        List<Games> isWhitePlaying = gameRepo.findAllPlayingGameByPlayerId(userId);
        if (isBlackPlaying != null && !isBlackPlaying.isEmpty()) {
            Games black = isBlackPlaying.get(0);
            Map<String, String> response = new HashMap<>();
            response.put("status", "FOUND");
            response.put("message", "A PLAYER WAS FOUND");
            response.put("id", black.getGameId().toString());
            response.put("type", black.getGameType());
            message.convertAndSendToUser(username, "/queue/matchmaking", response);
            return;
        }
        if (isWhitePlaying != null && !isWhitePlaying.isEmpty()) {
            Games white = isWhitePlaying.get(0);
            Map<String, String> response = new HashMap<>();
            response.put("status", "FOUND");
            response.put("message", "A PLAYER WAS FOUND");
            response.put("id", white.getGameId().toString());
            response.put("type", white.getGameType());
            message.convertAndSendToUser(username, "/queue/matchmaking", response);
            return;
        }

        double playerElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(userId, type).get()
                .getRatingValue();

        if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", userId.toString()))) {
            Map<String, Object> res = new HashMap<>();
            res.put("status", "Error");
            res.put("message", "You're already in Matchmacking !");
            message.convertAndSendToUser(username, "/topic/notification", res);
            return;
        }

        Object baseTimeObject = msg.get("min");
        Object additionTimeObject = msg.get("sec");
        if (baseTimeObject != null && baseTimeObject instanceof Number baseTime && additionTimeObject != null
                && additionTimeObject instanceof Number additionTime) {
            if (baseTime.longValue() < 30) {

                Map<String, String> response = new HashMap<>();
                response.put("status", "Error");
                response.put("message", "Invalid Time");
                message.convertAndSendToUser(username, "/queue/matchmaking", response);
                return;
            }
            if ("rapid".equals(type)) { // abort 600000
                if (baseTime.longValue() > 1200 || baseTime.longValue() < 600) {
                    Map<String, String> response = new HashMap<>();
                    response.put("status", "Error");
                    response.put("message", "Invalid Time");
                    message.convertAndSendToUser(username, "/queue/matchmaking", response);
                    return;
                }
            } else if ("blitz".equals(type)) {
                if (baseTime.longValue() > 600 || baseTime.longValue() < 180) {
                    Map<String, String> response = new HashMap<>();
                    response.put("status", "Error");
                    response.put("message", "Invalid Time");
                    message.convertAndSendToUser(username, "/queue/matchmaking", response);
                    return;
                }
            } else if ("bullet".equals(type)) {
                if (baseTime.longValue() > 180) {
                    Map<String, String> response = new HashMap<>();
                    response.put("status", "Error");
                    response.put("message", "Invalid Time");
                    message.convertAndSendToUser(username, "/queue/matchmaking", response);
                    return;
                }
            }

            Long baseTimeMills = baseTime.longValue() * 1000; // to convert sec to millsecunds
            Long additionTimeMills = additionTime.longValue() * 1000; // to convert sec to millsecunds
            String value = userId.toString() + ":" + baseTimeMills.toString() + ":" + additionTimeMills.toString();
            redis.opsForZSet().add("Matchmaking:" + type, value, playerElo);
            redis.opsForHash().put("Matchmaking:" + type + ":Time", value, Instant.now().toString());
            redis.opsForHash().put("Matchmaking", userId.toString(), type);
        } else {
            Map<String, String> response = new HashMap<>();
            response.put("status", "Error");
            response.put("message", "Time should be a number !");
            message.convertAndSendToUser(username, "/queue/matchmaking", response);
            return;
        }

        // }
        Map<String, String> response = new HashMap<>();
        response.put("status", "SEARCHING");
        response.put("message", "WAITING FOR PLAYERS.....");
        message.convertAndSendToUser(username, "/queue/matchmaking", response);

        // Games game = matchServ.joinAndMatch(player, "rapid");
    }

    @MessageMapping("/matchmaking/cancel")
    public void cancel(Principal principal, Map<String, Object> msg) {
        String username = principal.getName();
        String type = msg.get("gameType").toString();
        Object baseTimeObject = msg.get("min");
        Object additionTimeObject = msg.get("sec");

        if (!"rapid".equals(type) && !"blitz".equals(type) && !"bullet".equals(type))
            return; // I need to costum message for palyer how doesn't send type correct !!!!!

        Player player = playerRepo.findByPlayerId(userRepo.findFirstByUsername(username).getUserId()).orElseThrow();
        if (baseTimeObject != null && baseTimeObject instanceof Number baseTime && additionTimeObject != null
                && additionTimeObject instanceof Number additionTime) {

            Long baseTimeMills = baseTime.longValue() * 1000; // to convert sec to millsecunds
            Long additionTimeMills = additionTime.longValue() * 1000; // to convert sec to millsecunds
            String value = player.getPlayerId().toString() + ":" + baseTimeMills.toString() + ":"
                    + additionTimeMills.toString();

            if (redis.opsForZSet().remove("Matchmaking:" + type, value.toString()) == 1) {
                redis.opsForHash().delete("Matchmaking:" + type + ":Time", value.toString());
                redis.opsForHash().delete("Matchmaking", player.getPlayerId().toString());

                Map<String, String> response = new HashMap<>();
                response.put("status", "CANCEL");
                response.put("message", "CANCELED");
                message.convertAndSendToUser(username, "/queue/matchmaking", response);
            }
        }

    }

    /*
     * 3. Resignation
     * 
     * Standard UI:
     * 
     * "White wins by resignation."
     * 
     * "Black wins by resignation."
     * 
     * Announcer Style:
     * 
     * "Black surrenders. White wins."
     * 
     * "White concedes. Black claims victory."
     */

    @MessageMapping("/game/{gameType}/{gameId}/resign")
    @Transactional
    public void resign(Principal principal, Map<String, String> msg, @DestinationVariable String gameId,
            @DestinationVariable String gameType) {

        String status = msg.get("status");

        Users user = userRepo.findFirstByUsername(principal.getName());
        String lockKey = "Lock:" + gameType + ":" + gameId;
        RLock lock = redissonClient.getLock(lockKey);
        Boolean acquired = false;
        String MoveKey = "Moves:" + gameType + ":" + gameId;
        String GameKey = "Games:" + gameType + ":" + gameId;
        String MoveHistoryKey = MoveKey + ":SAN";

        Map<Object, Object> gameRedis = redis.opsForHash().entries(GameKey);

        try {
            acquired = lock.tryLock(500, TimeUnit.MILLISECONDS);
            if (Boolean.FALSE.equals(acquired)) {

                Map<String, String> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "Server is Busy!");
                message.convertAndSendToUser(user.getUsername(), "/topic/notification", res);
                return ;
            }
            if ("abort".equals(status)) {
                Games game = gameRepo.findByGameId(Long.parseLong(gameId))
                        .orElseThrow(() -> new IllegalStateException("NO Game are playing in DB!!!!"));
                Map<String, String> res = new HashMap<>();

                if ("WAITING".equals(game.getStatus())) {

                    if (game.getBlackId().equals(user.getUserId()) || game.getWhiteId().equals(user.getUserId())) {

                    Map<Object, Object> moveRedis = redis.opsForHash().entries(MoveKey);
                    long btime = 600000;
                    long wtime = 600000;
                    long timenow = 0;
                    if (moveRedis.containsKey("time")) {
                        Long lastMove = Long.parseLong(moveRedis.get("time").toString());
                        timenow = System.currentTimeMillis() - lastMove;
                    } else {
                        timenow = Duration
                                .between(LocalDateTime.parse(gameRedis.get("gameTime").toString()), LocalDateTime.now())
                                .toMillis();
                    }
                    Long prevBTime = moveRedis.containsKey("blackTime")
                            ? Long.parseLong(moveRedis.get("blackTime").toString())
                            : Long.parseLong(gameRedis.get("blackTime").toString());
                    Long prevWTime = moveRedis.containsKey("whiteTime")
                            ? Long.parseLong(moveRedis.get("whiteTime").toString())
                            : Long.parseLong(gameRedis.get("whiteTime").toString());
                    if (!moveRedis.containsKey("blackTime")) {
                        wtime = Math.max(0, prevWTime - timenow);
                        btime = prevBTime;
                    } else {
                        wtime = prevWTime;
                        btime = Math.max(0, prevBTime - timenow);
                    }

                        res.put("message", "The game before start!");
                        res.put("status", "ABORTED");
                        res.put("message", "The game is Aborted");
                        res.put("wtime", Long.toString(wtime));
                        res.put("btime", Long.toString(btime));
                        message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);
                        int row = gameRepo.deleteByGameId(Long.valueOf(gameId));
                        System.out.println("Deleted rows: " + row);
                        redis.unlink("Games:" + gameType + ":" + gameId);
                        redis.unlink("Moves:" + gameType + ":" + gameId);
                        redis.unlink("Moves:" + gameType + ":" + gameId + ":SAN");
                        // redis.unlink("Lock:" + gameId);
                        redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
                        return;
                    } else {
                        res.put("status", "Error");
                        res.put("message", "not authorized !");
                        message.convertAndSendToUser(user.getUsername(), "/topic/notification", res);
                        return;
                    }
                } else {

                    res.put("status", "Error");
                    res.put("message", "This game is started!");
                    message.convertAndSendToUser(user.getUsername(), "/topic/notification", res);
                    return;
                }

            } else if ("resign".equals(status)) {
                Games game = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId), "PLAYING")
                        .orElseThrow(() -> new IllegalStateException("NO Game are playing in DB!!!!"));

                Map<String, String> res = new HashMap<>();


                if (game.getBlackId().equals(user.getUserId())) {
                    ratingService.WinnerRating(game.getWhiteId(), game.getBlackId(), game.getGameId(), "white",
                            gameType, gameRedis);

                    Map<Object, Object> moveRedis = redis.opsForHash().entries(MoveKey);
                    long btime = 600000;
                    long wtime = 600000;
                    long timenow = 0;
                    if (moveRedis.containsKey("time")) {
                        Long lastMove = Long.parseLong(moveRedis.get("time").toString());
                        timenow = System.currentTimeMillis() - lastMove;
                    } else {
                        timenow = Duration
                                .between(LocalDateTime.parse(gameRedis.get("gameTime").toString()), LocalDateTime.now())
                                .toMillis();
                    }
                    Long prevBTime = moveRedis.containsKey("blackTime")
                            ? Long.parseLong(moveRedis.get("blackTime").toString())
                            : Long.parseLong(gameRedis.get("blackTime").toString());
                    Long prevWTime = moveRedis.containsKey("whiteTime")
                            ? Long.parseLong(moveRedis.get("whiteTime").toString())
                            : Long.parseLong(gameRedis.get("whiteTime").toString());

                    Object turnObject = moveRedis.get("turn");
                    if (turnObject != null) {
                        String turn = turnObject.toString();
                        if ("white".equals(turn)) {
                            btime = Math.max(0, prevBTime - timenow);
                            wtime = prevWTime;
                        } else {
                            wtime = Math.max(0, prevWTime - timenow);
                            btime = prevBTime;
                        }
                    } else {
                        wtime = Math.max(0, prevWTime - timenow);
                        btime = prevBTime;
                    }

                    game.setBlackTime(btime);
                    game.setWhiteTime(wtime);

                    game.setResult("white win");

                    Object w = redis.opsForHash().get(GameKey, "white");
                    res.put("winner", w == null ? "unknown" : w.toString());
                    res.put("message", "Black surrenders. White wins.");
                    game.setMessage("Black surrenders. White wins.");
                    game.setStatus("FINISHED");
                    game.setReason("resign");
                    gameRepo.save(game);
                    res.put("status", "FINISHED");
                    res.put("btime", String.valueOf(btime));
                    res.put("wtime", String.valueOf(wtime));

                    // I need to calculate time for echo player and send it to users

                    redis.unlink(GameKey);
                    redis.unlink(MoveKey);
                    redis.unlink(MoveHistoryKey);
                    redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");

                    message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);

                } else if (game.getWhiteId().equals(user.getUserId())) {

                    ratingService.WinnerRating(game.getBlackId(), game.getWhiteId(), game.getGameId(), "black",
                            gameType, gameRedis);

                    Map<Object, Object> moveRedis = redis.opsForHash().entries(MoveKey);
                    long btime = 600000;
                    long wtime = 600000;
                    long timenow = 0;
                    if (moveRedis.containsKey("time")) {
                        Long lastMove = Long.parseLong(moveRedis.get("time").toString());
                        timenow = System.currentTimeMillis() - lastMove;
                    } else {
                        timenow = Duration
                                .between(LocalDateTime.parse(gameRedis.get("gameTime").toString()), LocalDateTime.now())
                                .toMillis();
                    }
                    Long prevBTime = moveRedis.containsKey("blackTime")
                            ? Long.parseLong(moveRedis.get("blackTime").toString())
                            : Long.parseLong(gameRedis.get("blackTime").toString());
                    Long prevWTime = moveRedis.containsKey("whiteTime")
                            ? Long.parseLong(moveRedis.get("whiteTime").toString())
                            : Long.parseLong(gameRedis.get("whiteTime").toString());

                    Object turnObject = moveRedis.get("turn");
                    if (turnObject != null) {
                        String turn = turnObject.toString();
                        if ("white".equals(turn)) {
                            btime = Math.max(0, prevBTime - timenow);
                            wtime = prevWTime;
                        } else {
                            wtime = Math.max(0, prevWTime - timenow);
                            btime = prevBTime;
                        }
                    } else {
                        wtime = Math.max(0, prevWTime - timenow);
                        btime = prevBTime;
                    }

                    game.setBlackTime(btime);
                    game.setWhiteTime(wtime);

                    game.setResult("black win");
                    res.put("winner", redis.opsForHash().get(GameKey, "black").toString());
                    res.put("message", "White concedes. Black claims victory.");
                    res.put("btime", String.valueOf(btime));
                    res.put("wtime", String.valueOf(wtime));
                    game.setMessage("White concedes. Black claims victory.");
                    game.setStatus("FINISHED");
                    game.setReason("resign");
                    gameRepo.save(game);
                    res.put("status", "FINISHED");

                    redis.unlink(GameKey);
                    redis.unlink(MoveKey);
                    redis.unlink(MoveHistoryKey);
                    redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");

                    message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);
                }
            }
        } catch (Exception e) {
            e.printStackTrace(); 
            Map<String, String> res = new HashMap<>();
            res.put("status", "Error");
            res.put("message", "This game doesn't exist");
            message.convertAndSendToUser(user.getUsername(), "/topic/notification", res);
        } finally {
            if (acquired && lock.isHeldByCurrentThread())
                lock.unlock();
        }
    }

    /* Send notifications to player for playing or rematch */
    @MessageMapping("/notification")
    public void match(Principal principal, Map<String, String> msg) { // msg ["type", "user", "gameType"]
        String username = principal.getName();
        String type = msg.get("type");
        String desUser = msg.get("user");
        String baseTime = msg.get("baseTime");
        String addtionTime = msg.get("additionTime");

        System.out.println("Type ===> " + type);
        System.out.println("desUser ===> " + desUser);
        Users reciever = userRepo.findFirstByUsername(desUser);
        Users sender = userRepo.findFirstByUsername(username);

        if (reciever != null && sender != null) {
            Optional<Friends> friends = friendsRepo.findFriendsBySenderIdAndRecieverId(reciever.getUserId(),
                    sender.getUserId(), "block");
            if (friends != null && friends.isPresent() && !friends.isEmpty()) {
                // Friends f = friends.get();
                return;
            }
        }

        // if (username == null || desUser == null)
        // return;

        if ("match".equals(type)) { // msg ["type", user, gameType]
            System.out.println("*********************************************");
            String gameType = msg.get("gameType");
            String hashKey = "Match:" + gameType;
            Map<String, String> res = new HashMap<>();
            Users user = userRepo.findFirstByUsername(username);
            if (reciever == null) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "User not exist!");
                message.convertAndSendToUser(username, "/topic/notification", err);
                return;
            }

            Object isAlereadySendMatchObject = redis.opsForHash().get(hashKey, username);
            if (isAlereadySendMatchObject != null) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "You're already sending challenge!");
                message.convertAndSendToUser(username, "/topic/notification", err);
                return;
            }
            Object isAleadyObject = redis.opsForHash().get(hashKey, desUser);
            if (isAleadyObject != null) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "This user is already in challenging !");
                message.convertAndSendToUser(username, "/topic/notification", err);
                return;
            }

            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", user.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "You're already in Matchmacking !");
                message.convertAndSendToUser(username, "/topic/notification", err);
                return;
            }
            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", reciever.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", desUser + " already in Matchmacking !");
                message.convertAndSendToUser(username, "/topic/notification", err);
                return;
            }

            // add player who send challeng to redis !!!!!!
            redis.opsForHash().delete(hashKey, username);

            redis.opsForHash().put(hashKey, username, desUser);

            redis.expire("Match:" + gameType, Duration.ofMinutes(1));

            Notification newNot = new Notification();
            newNot.setIsRead(false);
            newNot.setMessage(username + " challenged you to a " + gameType + " game!");
            newNot.setPlayerId(reciever.getUserId());
            newNot.setSender(username);
            // newNot.setTime();
            newNot.setType("challenge");
            notiRepo.save(newNot);

            res.put("type", type);
            res.put("user", username);
            res.put("gameType", gameType);
            res.put("baseTime", baseTime);
            res.put("additionTime", addtionTime);
            message.convertAndSendToUser(desUser, "/topic/notification", res);
        } else if ("reject".equals(type)) { // msg [type, user, gameType]
            // send reject response and show it with toast sonnar
            String gameType = msg.get("gameType");
            String hashKey = "Match:" + gameType;
            Users user = userRepo.findFirstByUsername(username);
            Object userObject = redis.opsForHash().get(hashKey, desUser);
            if (userObject == null) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "Challenge is Canceled !!!!");
                message.convertAndSendToUser(username, "/topic/notification", res);
                return;
            }
            if (reciever == null) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "User not exist!");
                message.convertAndSendToUser(username, "/topic/notification", err);
                return;
            }
            if (!userObject.toString().equals(username)) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "This challenge was not addressed to you");
                message.convertAndSendToUser(username, "/topic/notification", res);
                return;
            }

            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", user.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "You're already in Matchmacking !");
                message.convertAndSendToUser(username, "/topic/notification", err);
                return;
            }
            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", reciever.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", desUser + " already in Matchmacking !");
                message.convertAndSendToUser(username, "/topic/notification", err);
                return;
            }
            // redis.opsForHash().delete(hashKey, desUser);
            // Map<String, String> res = new HashMap<>();
            // res.put("type", type);
            // res.put("user", username);
            // // res.put("", hashKey)
            // message.convertAndSendToUser(desUser, "/topic/notification", res);

            // String gameType = msg.get("gameType");
            // String hashKey = "Match:" + gameType;
            redis.opsForHash().delete(hashKey, desUser);
            Map<String, String> response = new HashMap<>();
            response.put("status", "CANCEL");
            response.put("message", "Rematch");
            message.convertAndSendToUser(username, "/queue/matchmaking", response);
            message.convertAndSendToUser(desUser, "/queue/matchmaking", response);
        } else if ("accept".equals(type)) {
            String gameType = msg.get("gameType");
            String hashKey = "Match:" + gameType;
            Users user = userRepo.findFirstByUsername(username);
            Users desuser = userRepo.findFirstByUsername(desUser);
            if (desuser == null) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "User not exist!");
                message.convertAndSendToUser(username, "/topic/notification", err);
                return;
            }
            Object storedRecipient = redis.opsForHash().get(hashKey, desUser);
            if (storedRecipient == null) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "Challenge is cancelled");
                message.convertAndSendToUser(username, "/topic/notification", res);
                return;
            }
            if (!storedRecipient.toString().equals(username)) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "This challenge was not addressed to you");
                message.convertAndSendToUser(username, "/topic/notification", res);
                return;
            }

            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", user.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "You're already in Matchmacking !");
                message.convertAndSendToUser(username, "/topic/notification", err);
                return;
            }
            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", desuser.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", desUser + " already in Matchmacking !");
                message.convertAndSendToUser(username, "/topic/notification", err);
                return;
            }
            if (addtionTime == null || baseTime == null) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("Message", "Something is Wrong !!!");
                message.convertAndSendToUser(username, "/topic/notification", res);
                return;
            }

            if (redis.opsForHash().get(hashKey, desUser) == null) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("Message", "Challenge is Canceled !!!!");
                message.convertAndSendToUser(username, "/topic/notification", res);
                return;
            }

            String[] piar = username.compareTo(desUser) < 0 ? new String[] { username, desUser }
                    : new String[] { desUser, username };

            String acceptKey = "MatchAccept:" + gameType + ":" + piar[0] + ":" + piar[1];

            if (!redis.opsForValue().setIfAbsent(acceptKey, "1", Duration.ofSeconds(5)))
                return;

            redis.opsForHash().delete(hashKey, desUser);
            long playerId = userRepo.findFirstByUsername(desUser).getUserId();
            long opponentId = userRepo.findFirstByUsername(username).getUserId();

            double playerElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(playerId, gameType).get().getRatingValue();
            double opponentElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(opponentId, gameType).get().getRatingValue();

            gameService.createNewGame(playerId, opponentId, playerElo, opponentElo, gameType,
                    baseTime + ":" + addtionTime);

        } else if ("cancel".equals(type)) {
            String gameType = msg.get("gameType");
            String hashKey = "Match:" + gameType;
            Object storedRecipient = redis.opsForHash().get(hashKey, username);
            if (storedRecipient == null)
                return;
            redis.opsForHash().delete(hashKey, username);
            Map<String, String> response = new HashMap<>();
            response.put("status", "CANCEL");
            response.put("message", "Rematch");
            message.convertAndSendToUser(username, "/queue/matchmaking", response);
            message.convertAndSendToUser(storedRecipient.toString(), "/queue/matchmaking", response);
        }

    }

    @MessageMapping("/friends")
    @Transactional
    public void sendFriendRequest(Principal principal, Map<String, String> msg) {
        String SenderUsername = principal.getName();
        Users Sender = userRepo.findFirstByUsername(SenderUsername);
        Users Reciver = userRepo.findFirstByUsername(msg.get("username"));
        Map<String, String> res = new HashMap<>();

        String lockId = UUID.randomUUID().toString();
        boolean locked = redis.opsForValue()
                .setIfAbsent("Lock:friends", lockId, Duration.ofSeconds(10));

        if (Boolean.FALSE.equals(locked)) {
            res.put("status", "Error");
            res.put("message", "Server is busy, pls wait and try again!");
            message.convertAndSendToUser(SenderUsername, "/topic/notification", res);
            return;
        }

        if (Sender == null || Reciver == null) {
            res.put("status", "Error");
            res.put("message", "pls make sure to send a username!");
            message.convertAndSendToUser(SenderUsername, "/topic/notification", res);
            return;
        }
        if (Sender.getUserId().equals(Reciver.getUserId())) {
            res.put("status", "Error");
            res.put("message", "You can't be friends with yourself!");
            message.convertAndSendToUser(SenderUsername, "/topic/notification", res);
            return;
        }
        try {

            Optional<Friends> friendsOne = friendsRepo.findBySenderIdAndRecieverId(Sender.getUserId(),
                    Reciver.getUserId());
            Optional<Friends> friendsTwo = friendsRepo.findBySenderIdAndRecieverId(Reciver.getUserId(),
                    Sender.getUserId());

            if (friendsOne != null && !friendsOne.isEmpty()) {

                res.put("status", "Error");
                res.put("message", "You're aleardy a freinds with this user");
                message.convertAndSendToUser(SenderUsername, "/topic/notification", res);
                return;
            } else if (friendsTwo != null && !friendsTwo.isEmpty()) {

                res.put("status", "Error");
                res.put("message", "You're aleardy a freinds with this user");
                message.convertAndSendToUser(SenderUsername, "/topic/notification", res);
                return;
            }

            Friends newFriend = new Friends();
            newFriend.setSenderId(Sender.getUserId());
            newFriend.setRecieverId(Reciver.getUserId());
            newFriend.setStatus("pending");
            friendsRepo.save(newFriend);
            Notification newNotification = new Notification();

            newNotification.setPlayerId(Reciver.getUserId());
            newNotification.setIsRead(false);
            newNotification.setMessage(SenderUsername + " send you a friend request");
            newNotification.setType("friendRequest");
            newNotification.setSender(SenderUsername);
            notiRepo.save(newNotification);

            res.put("type", "friendRequest");
            res.put("user", SenderUsername);
            res.put("message", newNotification.getMessage());
            message.convertAndSendToUser(Reciver.getUsername(), "/topic/notification", res);
        } finally {
            if (lockId.equals(redis.opsForValue().get("Lock:friends")))
                redis.unlink("Lock:friends");
        }
    }

    @MessageMapping("/chat")
    public void chat(Principal principal, Map<String, Object> data) {
        String username = principal.getName();
        Object recieverObject = data.get("username");
        Object idObject = data.get("id");
        Object messageObject = data.get("message");

        try {

            if (idObject == null || messageObject == null)
                return;

            String msg = messageObject.toString().trim();
            if (msg.isEmpty() || msg.length() > 256)
                return;

            if (recieverObject != null && idObject != null && messageObject != null) {
                String reciever = recieverObject.toString().trim();
                Long roomId = Long.parseLong(idObject.toString());
                Users reciverUser = userRepo.findFirstByUsername(reciever);
                Users SenderUser = userRepo.findFirstByUsername(username);

                Friends room = friendsRepo.findById(roomId).orElseThrow(() -> new Exception("No friends found"));
                if (room != null) {
                    if (!room.getStatus().equals("friends")) {

                        Map<String, Object> Notification = new HashMap<>();

                        Notification.put("type", "message");
                        Notification.put("user", username);
                        Notification.put("message", "Something is Wrong !");
                        message.convertAndSendToUser(reciever, "/topic/notification", Notification);
                        return;
                    }
                    if ((reciverUser.getUserId().equals(room.getRecieverId())
                            || reciverUser.getUserId().equals(room.getSenderId()))
                            && (SenderUser.getUserId().equals(room.getRecieverId())
                                    || SenderUser.getUserId().equals(room.getSenderId()))) {
                        if (msg.length() > 256)
                            return;

                        Chat chat = new Chat();
                        LocalDateTime now = LocalDateTime.now();
                        chat.setMessage(msg);
                        chat.setReceiverId(reciverUser.getUserId());
                        chat.setRoomId(roomId);
                        chat.setSenderId(SenderUser.getUserId());
                        chat.setType("friends");
                        chat.setTime(Timestamp.valueOf(now));

                        chatRepo.save(chat);

                        Map<String, Object> res = new HashMap<>();
                        res.put("type", "message");
                        res.put("sender", username);
                        res.put("reciever", reciverUser.getUsername());
                        res.put("message", msg);
                        res.put("id", roomId);
                        res.put("time", Timestamp.valueOf(now));

                        // for Notification !
                        // for Notification !
                        Notification newNotification = new Notification();
                        newNotification.setPlayerId(reciverUser.getUserId());
                        newNotification.setIsRead(false);
                        newNotification.setMessage("You have new message from " + username);
                        newNotification.setType("message");
                        newNotification.setSender(username);
                        notiRepo.save(newNotification);

                        // For freinds !!!!
                        Optional<Friends> optionalFriends = friendsRepo.findById(roomId);
                        if (optionalFriends != null && !optionalFriends.isEmpty()) {
                            Friends friends = optionalFriends.get();
                            friends.setUpdateAt(Timestamp.valueOf(now));
                            friendsRepo.save(friends);
                        } else {
                            System.out.printf("chat: friends row {} not found, skipping update_at", roomId);
                        }

                        Map<String, Object> Notification = new HashMap<>();

                        Notification.put("type", "message");
                        Notification.put("user", username);
                        Notification.put("message", newNotification.getMessage());
                        message.convertAndSendToUser(reciever, "/topic/notification", Notification);

                        message.convertAndSendToUser(reciever, "/topic/chat", res);
                        message.convertAndSendToUser(username, "/topic/chat", res);
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Chat error: " + e.getMessage());
            e.printStackTrace();
        }

    }

}

// trace online user to subscribe to /topic/online/{username}