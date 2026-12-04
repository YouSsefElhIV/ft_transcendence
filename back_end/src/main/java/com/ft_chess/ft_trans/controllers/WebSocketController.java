package com.ft_chess.ft_trans.controllers;

import java.security.Principal;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import com.ft_chess.ft_trans.DTO.MovesData;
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

    @MessageMapping("/game/{gameType}/{gameId}/move")

    public void handlerGame(MovesData msg, Principal principal, @DestinationVariable String gameId,
            @DestinationVariable String gameType) {

        String GameKey = "Games:" + gameType + ":" + gameId;
        String MoveKey = "Moves:" + gameType + ":" + gameId;
        RLock lock = redissonClient.getLock("Lock:" + gameType + ":" + gameId);
        boolean acquired = false;
        try {

            Users user = userRepo.findFirstByEmail(principal.getName());
            if (user == null)
                return;
            String username = user.getUsername();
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
                        if (w != null && !w.equals(username)) {
                            throw new IllegalStateException("Wait for opponent");
                        }
                        msg.setTurn("w");

                        wtime = Math.max(0, prevWTime - timenow);
                        btime = prevBTime;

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

                            moveRedis.put("whiteCapture", newPiece);
                            msg.setWhiteCapture(symbole);
                        }
                    } else {
                        Object b = redis.opsForHash().get(GameKey, "black");
                        if (b != null && !gameRedis.get("black").equals(username)) {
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
                    redis.delete(GameKey + ":draw");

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
            } catch (Exception e) {
                e.printStackTrace();
                Map<String, String> response = new HashMap<>();
                response.put("status", "Error");
                response.put("massage", "Something is worng !");
                message.convertAndSendToUser(principal.getName(), "/topic/notification", response);
                return;
            }
            Map<String, String> response = new HashMap<>();
            response.put("status", "Not acceptable");
            response.put("massage", "Invalid Move");
            message.convertAndSendToUser(principal.getName(), "/topic/notification", response);
            return;
        } catch (Exception e) {
            e.printStackTrace();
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
        String email = principal.getName();

        String GameKey = "Games:" + gameType + ":" + gameId;
        Object drawAllow = redis.opsForHash().get(GameKey, "draw");
        String MoveKey = "Moves:" + gameType + ":" + gameId;
        String MoveHistoryKey = MoveKey + ":SAN";
        String lockKey = "Lock:" + gameType + ":" + gameId;

        RLock lock = redissonClient.getLock(lockKey);
        boolean acquired = false;

        Users user = userRepo.findFirstByEmail(email);
        if (user == null)
            return;
        String username = user.getUsername();
        try {
            acquired = lock.tryLock(500, TimeUnit.MILLISECONDS);
            if (Boolean.FALSE.equals(acquired)) {

                Map<String, String> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "Server is Busy!");
                message.convertAndSendToUser(principal.getName(), "/topic/notification", res);
                return;
            }
            Games game = gameRepo.findByGameId(Long.parseLong(gameId)).orElse(null);
            if (game == null) {
                Map<String, String> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "This game doesn't exist !");
                message.convertAndSendToUser(principal.getName(), "/topic/notification", res);
                return;
            }
            if (Boolean.FALSE.equals("PLAYING".equals(game.getStatus()))) {
                Map<String, String> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "This game not playing yet!");
                message.convertAndSendToUser(principal.getName(), "/topic/notification", res);
                return;
            }
            boolean isBlack = game.getBlackId().equals(user.getUserId());
            boolean isWhite = game.getWhiteId().equals(user.getUserId());
            if (!isBlack && !isWhite) {

                return;
            }
            if (drawAllow != null) {
                if ("yes".equals(drawAllow)) {
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "reject");
                    res.put("message", "draw is not allowed anymore in this game !");
                    message.convertAndSendToUser(principal.getName(),
                            "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    return;
                }
            }

            if ("draw".equals(msg.get("status"))) {
                if (redis.hasKey(GameKey + ":draw")) {
                    Object userRaw = redis.opsForHash().get(GameKey + ":draw", "username");
                    if (userRaw != null) {
                        String redisUser = userRaw.toString();
                        if (redisUser.equals(username)) {
                            Map<String, String> res = new HashMap<>();
                            res.put("status", "Error");
                            res.put("message", "Please wait 1 minute before resending the draw offer.");
                            message.convertAndSendToUser(principal.getName(), "/topic/notification", res);
                            return;
                        }
                    }
                    redis.unlink(GameKey + ":draw");
                }

                redis.opsForHash().put(GameKey + ":draw", "username", username);
                redis.expire(GameKey + ":draw", Duration.ofSeconds(60));
            }

            if (!redis.hasKey(GameKey) || !redis.hasKey(MoveKey) || !redis.hasKey(MoveHistoryKey)) {

                Map<String, String> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "This game doesn't exist !");
                message.convertAndSendToUser(principal.getName(), "/topic/notification", res);
                return;
            }
            Map<Object, Object> gameRedis = redis.opsForHash().entries(GameKey);

            String status = msg.get("status");

            if (game.getBlackId().equals(user.getUserId())) {
                Users opponent = userRepo.findFirstByUserId(game.getWhiteId());
                if (opponent == null)
                    return;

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
                    if (username.equals(sender)) {

                        Map<String, String> res = new HashMap<>();
                        res.put("status", "Error");
                        res.put("message", "You can't send a draw to you'r self!");
                        message.convertAndSendToUser(principal.getName(), "/topic/notification", res);
                        return;
                    }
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
                    // String all = msg.get("all");

                    // if ("yes".equals(all)) {
                    // redis.opsForHash().put(GameKey, "draw", all);
                    // }
                    redis.delete(GameKey + ":draw");

                    Map<String, String> res = new HashMap<>();
                    res.put("status", "reject");
                    message.convertAndSendToUser(opponent.getEmail(),
                            "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    return;
                }

                else {
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "draw");
                    message.convertAndSendToUser(opponent.getEmail(),
                            "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    res.remove("status");
                    res.put("status", "info");
                    res.put("message", "The draw offer has been send it!");
                    message.convertAndSendToUser(email, "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    return;
                }
            } else if (game.getWhiteId().equals(user.getUserId())) {
                Users opponent = userRepo.findFirstByUserId(game.getBlackId());
                if (opponent == null)
                    return;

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
                    message.convertAndSendToUser(opponent.getEmail(),
                            "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    return;
                }

                else if (status.equals("draw")) {
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "draw");
                    message.convertAndSendToUser(opponent.getEmail(),
                            "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    res.remove("status");
                    res.put("status", "info");
                    res.put("message", "The draw offer has been send it!");
                    message.convertAndSendToUser(principal.getName(),
                            "/topic/game/" + gameType + "/" + gameId + "/status", res);
                    return;
                }
            } else {
                message.convertAndSendToUser(principal.getName(), "/topic/game/" + gameType + "/" + gameId + "/status",
                        "Not allowed");
                return;
            }
        } catch (Exception e) {
            e.printStackTrace();
        } finally {
            if (acquired && lock.isHeldByCurrentThread())
                lock.unlock();
        }

    }

    @MessageMapping("/game/{gameType}/{gameId}/chat")
    @Transactional
    public void gameChat(Map<String, String> msg, @DestinationVariable String gameId, Principal principal,
            @DestinationVariable String gameType) {
        String email = principal.getName();
        Users user = userRepo.findFirstByEmail(email);
        if (user == null)
            return;
        Long userId = user.getUserId();
        String destination = "/topic/game/" + gameType + "/" + gameId + "/chat";

        String GameKey = "Games:" + gameType + ":" + gameId;
        String messag = msg.get("message");
        if (messag == null || messag.isBlank() || messag.length() > 50) {
            Map<String, String> res = new HashMap<>();
            res.put("status", "Error");
            res.put("message", "something is wrong in your chat !");
            message.convertAndSendToUser(email, "/topic/notification", res);
            return;
        }
        if (!redis.hasKey(GameKey))
            return;

        ProfanityFilter filter = new ProfanityFilter();

        Map<String, String> data = new HashMap<>();

        if (redis.opsForValue().get("Users:report:" + email) != null) {
            Long numWorning = Long.parseLong(redis.opsForValue().get("Users:report:" + email));
            if (numWorning + 1 >= 3) {
                data.put("status", "BANNED");
                data.put("message", "You have been bannd for sending message in this game");
                message.convertAndSendToUser(email, "/topic/game/" + gameType + "/" + gameId + "/status", data);

                return;
            }
        }

        if (filter.test("en", msg.get("message"))) {
            if (redis.opsForValue().get("Users:report:" + email) != null) {
                Long numWorning = Long.parseLong(redis.opsForValue().get("Users:report:" + email));
                redis.opsForValue().set("Users:report:" + email, String.valueOf(numWorning + 1));
                if (numWorning + 1 >= 3) {
                    data.put("status", "BANNED");
                    data.put("message", "You have been bannd for sending message in this game");
                    message.convertAndSendToUser(email, "/topic/game/" + gameType + "/" + gameId + "/status", data);
                    return;
                }
            } else {
                redis.opsForValue().set("Users:report:" + email, String.valueOf(1));
            }
            data.put("status", "BLOCK");
            data.put("message", "Your message containe a bad word !");
            message.convertAndSendToUser(email, "/topic/game/" + gameType + "/" + gameId + "/status", data);
            return;
        }
        Chat chat = new Chat();

        chat.setMessage(msg.get("message"));
        chat.setRoomId(Long.parseLong(gameId));
        chat.setSenderId(user.getUserId());

        Long whiteId = Long.parseLong(redis.opsForHash().get("Games:" + gameType + ":" + gameId, "whiteId").toString());
        Long blackId = Long.parseLong(redis.opsForHash().get("Games:" + gameType + ":" + gameId, "blackId").toString());
        if (whiteId.equals(userId) || blackId.equals(userId)) {
            chat.setType("game");
        } else {
            chat.setType("spectators");
            destination = "/topic/game/" + gameType + "/" + gameId + "/chat/spectators";
        }

        chatRepo.save(chat);

        data.put("username", user.getUsername());
        data.put("message", msg.get("message"));

        data.put("time", LocalDateTime.now().toString());
        message.convertAndSend(destination, data);
        return;
    }

    @MessageMapping("/matchmaking/join")
    public void join(Principal principal, Map<String, Object> msg) {
        String email = principal.getName();

        Users user = userRepo.findFirstByEmail(email);
        if (user == null || msg.get("gameType") == null || msg.get("min") == null || msg.get("sec") == null)
            return;
        String username = user.getUsername();

        String type = msg.get("gameType").toString();
        String hashKey = "Match:" + type;

        Object desUser = redis.opsForHash().get(hashKey, email);
        if (desUser != null) {
            Map<String, Object> res = new HashMap<>();
            res.put("status", "Error");
            res.put("message", "You're sending a challange to " + desUser.toString() + ", pls cancel it !");
            message.convertAndSendToUser(email, "/topic/notification", res);
        }

        if (!"rapid".equals(type) && !"blitz".equals(type) && !"bullet".equals(type))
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
            message.convertAndSendToUser(email, "/queue/matchmaking", response);
            return;
        }
        if (isWhitePlaying != null && !isWhitePlaying.isEmpty()) {
            Games white = isWhitePlaying.get(0);
            Map<String, String> response = new HashMap<>();
            response.put("status", "FOUND");
            response.put("message", "A PLAYER WAS FOUND");
            response.put("id", white.getGameId().toString());
            response.put("type", white.getGameType());
            message.convertAndSendToUser(email, "/queue/matchmaking", response);
            return;
        }

        double playerElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(userId, type).get()
                .getRatingValue();

        if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", userId.toString()))) {
            Map<String, Object> res = new HashMap<>();
            res.put("status", "Error");
            res.put("message", "You're already in Matchmacking !");
            message.convertAndSendToUser(email, "/topic/notification", res);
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
                message.convertAndSendToUser(email, "/queue/matchmaking", response);
                return;
            }
            if ("rapid".equals(type)) {
                if (baseTime.longValue() != 600) {
                    Map<String, String> response = new HashMap<>();
                    response.put("status", "Error");
                    response.put("message", "Invalid Time");
                    message.convertAndSendToUser(email, "/queue/matchmaking", response);
                    return;
                }
            } else if ("blitz".equals(type)) {
                if (baseTime.longValue() != 180) {
                    Map<String, String> response = new HashMap<>();
                    response.put("status", "Error");
                    response.put("message", "Invalid Time");
                    message.convertAndSendToUser(email, "/queue/matchmaking", response);
                    return;
                }
            } else if ("bullet".equals(type)) {
                if (baseTime.longValue() != 60) {
                    Map<String, String> response = new HashMap<>();
                    response.put("status", "Error");
                    response.put("message", "Invalid Time");
                    message.convertAndSendToUser(email, "/queue/matchmaking", response);
                    return;
                }
            }

            Long baseTimeMills = baseTime.longValue() * 1000;
            Long additionTimeMills = additionTime.longValue() * 1000;
            if (!gameService.isTimeControlValid(type, baseTimeMills.intValue()) || additionTimeMills != 0) {
                Map<String, String> response = new HashMap<>();
                response.put("status", "Error");
                response.put("message", "Invalid Time Control for " + type + " game !");
                message.convertAndSendToUser(email, "/queue/matchmaking", response);
                return;
            }
            String value = userId.toString() + ":" + baseTimeMills.toString() + ":" + additionTimeMills.toString();
            redis.opsForZSet().add("Matchmaking:" + type, value, playerElo);
            redis.opsForHash().put("Matchmaking:" + type + ":Time", value, Instant.now().toString());
            redis.opsForHash().put("Matchmaking", userId.toString(), type);
        } else {
            Map<String, String> response = new HashMap<>();
            response.put("status", "Error");
            response.put("message", "Time should be a number !");
            message.convertAndSendToUser(email, "/queue/matchmaking", response);
            return;
        }

        Map<String, String> response = new HashMap<>();
        response.put("status", "SEARCHING");
        response.put("message", "WAITING FOR PLAYERS.....");
        message.convertAndSendToUser(email, "/queue/matchmaking", response);

    }

    @MessageMapping("/matchmaking/cancel")
    public void cancel(Principal principal, Map<String, Object> msg) {
        String email = principal.getName();

        Users user = userRepo.findFirstByEmail(email);
        if (user == null)
            return;

        String username = user.getUsername();

        String type = msg.get("gameType").toString();
        Object baseTimeObject = msg.get("min");
        Object additionTimeObject = msg.get("sec");

        if (!"rapid".equals(type) && !"blitz".equals(type) && !"bullet".equals(type))
            return;

        Player player = playerRepo.findByPlayerId(userRepo.findFirstByUsername(username).getUserId()).orElseThrow();
        if (baseTimeObject != null && baseTimeObject instanceof Number baseTime && additionTimeObject != null
                && additionTimeObject instanceof Number additionTime) {

            Long baseTimeMills = baseTime.longValue() * 1000;
            Long additionTimeMills = additionTime.longValue() * 1000;
            String value = player.getPlayerId().toString() + ":" + baseTimeMills.toString() + ":"
                    + additionTimeMills.toString();

            if (redis.opsForZSet().remove("Matchmaking:" + type, value.toString()) == 1) {
                redis.opsForHash().delete("Matchmaking:" + type + ":Time", value.toString());
                redis.opsForHash().delete("Matchmaking", player.getPlayerId().toString());

                Map<String, String> response = new HashMap<>();
                response.put("status", "CANCEL");
                response.put("message", "CANCELED");
                message.convertAndSendToUser(email, "/queue/matchmaking", response);
            }
        }

    }

    @MessageMapping("/game/{gameType}/{gameId}/resign")
    @Transactional
    public void resign(Principal principal, Map<String, String> msg, @DestinationVariable String gameId,
            @DestinationVariable String gameType) {

        String status = msg.get("status");

        Users user = userRepo.findFirstByEmail(principal.getName());
        if (user == null)
            return;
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
                message.convertAndSendToUser(user.getEmail(), "/topic/notification", res);
                return;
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
                                    .between(LocalDateTime.parse(gameRedis.get("gameTime").toString()),
                                            LocalDateTime.now())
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

                        game.setStatus("ABORTED");
                        gameRepo.deleteById(Long.parseLong(gameId));

                        res.put("message", "The game before start!");
                        res.put("status", "ABORTED");
                        res.put("message", "The game is Aborted");
                        res.put("wtime", Long.toString(wtime));
                        res.put("btime", Long.toString(btime));
                        message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);
                        redis.unlink("Games:" + gameType + ":" + gameId);
                        redis.unlink("Moves:" + gameType + ":" + gameId);
                        redis.unlink("Moves:" + gameType + ":" + gameId + ":SAN");

                        redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
                        return;
                    } else {
                        res.put("status", "Error");
                        res.put("message", "not authorized !");
                        message.convertAndSendToUser(user.getEmail(), "/topic/notification", res);
                        return;
                    }
                } else {

                    res.put("status", "Error");
                    res.put("message", "This game is started!");
                    message.convertAndSendToUser(user.getEmail(), "/topic/notification", res);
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
            message.convertAndSendToUser(user.getEmail(), "/topic/notification", res);
        } finally {
            if (acquired && lock.isHeldByCurrentThread())
                lock.unlock();
        }
    }

    @MessageMapping("/notification")
    public void match(Principal principal, Map<String, String> msg) {
        String email = principal.getName();
        Users Sender = userRepo.findFirstByEmail(email);
        if (Sender == null)
            return;
        String username = Sender.getUsername();
        String type = msg.get("type");
        String desUser = msg.get("user");
        String baseTime = msg.get("baseTime");
        String addtionTime = msg.get("additionTime");
        String gameType = msg.get("gameType");

        boolean needsTime = "match".equals(type) || "accept".equals(type);

        if (gameType == null || (needsTime && (baseTime == null || addtionTime == null))) {
            Map<String, Object> res = new HashMap<>();
            res.put("status", "Error");
            res.put("Message", "Something is Wrong !!!");
            message.convertAndSendToUser(email, "/topic/notification", res);
            return;
        }

        if (needsTime) {
            try {
                if (Integer.valueOf(addtionTime) != 0) {
                    Map<String, Object> res = new HashMap<>();
                    res.put("status", "Error");
                    res.put("Message", "Something is Wrong !!!");
                    message.convertAndSendToUser(email, "/topic/notification", res);
                    return;
                }
                if (!gameService.isTimeControlValid(gameType, Integer.valueOf(baseTime))) {
                    Map<String, Object> err = new HashMap<>();
                    err.put("status", "Error");
                    err.put("message", "Invalid time control");
                    message.convertAndSendToUser(email, "/topic/notification", err);
                    return;
                }
            } catch (Exception e) {
                e.printStackTrace();

                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("Message", "Something is Wrong !!!");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }
        }

        Users reciever = userRepo.findFirstByUsername(desUser);
        if (reciever == null) {
            Map<String, Object> err = new HashMap<>();
            err.put("status", "Error");
            err.put("message", "User not exist!");
            message.convertAndSendToUser(email, "/topic/notification", err);
            return;
        }

        if (reciever != null && Sender != null) {
            Optional<Friends> friends = friendsRepo.findFriendsBySenderIdAndRecieverId(reciever.getUserId(),
                    Sender.getUserId(), "block");
            if (friends != null && friends.isPresent() && !friends.isEmpty()) {
                return;
            }
        }

        if (reciever.getUserId().equals(Sender.getUserId())) {
            Map<String, Object> err = new HashMap<>();
            err.put("status", "Error");
            err.put("message", "You can't do this to yourself.");
            message.convertAndSendToUser(email, "/topic/notification", err);
            return;
        }

        if ("match".equals(type)) {
            String hashKey = "Match:" + gameType;
            String value = reciever.getEmail() + ":" + baseTime + ":" + addtionTime;
            Map<String, String> res = new HashMap<>();
            if (reciever == null) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "User not exist!");
                message.convertAndSendToUser(email, "/topic/notification", err);
                return;
            }

            Object isAlereadySendMatchObject = redis.opsForHash().get(hashKey, email);
            if (isAlereadySendMatchObject != null) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "You're already sending challenge!");
                message.convertAndSendToUser(email, "/topic/notification", err);
                return;
            }
            Object isAleadyObject = redis.opsForHash().get(hashKey, reciever.getEmail());
            if (isAleadyObject != null) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "This user is already in challenging !");
                message.convertAndSendToUser(email, "/topic/notification", err);
                return;
            }

            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", Sender.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "You're already in Matchmacking !");
                message.convertAndSendToUser(email, "/topic/notification", err);
                return;
            }
            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", reciever.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", desUser + " already in Matchmacking !");
                message.convertAndSendToUser(email, "/topic/notification", err);
                return;
            }

            redis.opsForHash().delete(hashKey, email);

            redis.opsForHash().put(hashKey, email, value);

            redis.expire("Match:" + gameType, Duration.ofSeconds(30));

            Notification newNot = new Notification();
            newNot.setIsRead(false);
            newNot.setMessage(username + " challenged you to a " + gameType + " game!");
            newNot.setPlayerId(reciever.getUserId());
            newNot.setSender(username);

            newNot.setType("challenge");
            notiRepo.save(newNot);

            res.put("type", type);
            res.put("user", username);
            res.put("gameType", gameType);
            res.put("baseTime", baseTime);
            res.put("additionTime", addtionTime);
            message.convertAndSendToUser(reciever.getEmail(), "/topic/notification", res);
            Map<String, Object> senderRes = new HashMap<>();
            senderRes.put("status", "Accept");
            senderRes.put("message", "You're send a challenge to " + desUser + ".");
            message.convertAndSendToUser(email, "/topic/notification", senderRes);

        } else if ("reject".equals(type)) {

            String hashKey = "Match:" + gameType;
            Object userObject = redis.opsForHash().get(hashKey, reciever.getEmail());
            if (userObject == null) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "Challenge is Canceled !!!!");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }
            String[] values = userObject.toString().split(":", 3);
            if (values.length != 3) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "malformed challenge");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }
            if (!values[0].equals(email)) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "This challenge was not addressed to you");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }
            if (!values[1].equals(baseTime)) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "Base time not valid !");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }

            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", Sender.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "You're already in Matchmacking !");
                message.convertAndSendToUser(email, "/topic/notification", err);
                return;
            }
            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", reciever.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", desUser + " already in Matchmacking !");
                message.convertAndSendToUser(email, "/topic/notification", err);
                return;
            }
            redis.opsForHash().delete(hashKey, reciever.getEmail());
            Map<String, String> response = new HashMap<>();
            response.put("status", "CANCEL");
            response.put("message", "Rematch");
            message.convertAndSendToUser(email, "/queue/matchmaking", response);
            message.convertAndSendToUser(reciever.getEmail(), "/queue/matchmaking", response);
        } else if ("accept".equals(type)) {
            String hashKey = "Match:" + gameType;
            Object storedRecipient = redis.opsForHash().get(hashKey, reciever.getEmail());
            if (storedRecipient == null) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "Challenge is cancelled");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }
            String[] values = storedRecipient.toString().split(":", 3);
            if (values.length != 3) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "malformed challenge");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }
            if (!values[0].equals(email)) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "This challenge was not addressed to you");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }
            if (!values[1].equals(baseTime)) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "Base time not valid !");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }

            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", Sender.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", "You're already in Matchmacking !");
                message.convertAndSendToUser(email, "/topic/notification", err);
                return;
            }
            if (Boolean.TRUE.equals(redis.opsForHash().hasKey("Matchmaking", reciever.getUserId().toString()))) {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "Error");
                err.put("message", desUser + " already in Matchmacking !");
                message.convertAndSendToUser(email, "/topic/notification", err);
                return;
            }

            if (redis.opsForHash().get(hashKey, reciever.getEmail()) == null) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("Message", "Challenge is Canceled !!!!");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }

            Long removed = redis.opsForHash().delete(hashKey, reciever.getEmail());
            if (removed == null || removed == 0L) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "Challenge was already accepted or cancelled");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }
            long playerId = reciever.getUserId();
            long opponentId = Sender.getUserId();

            double playerElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(playerId, gameType).get().getRatingValue();
            double opponentElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(opponentId, gameType).get().getRatingValue();

            gameService.createNewGame(playerId, opponentId, playerElo, opponentElo, gameType,
                    baseTime + ":" + addtionTime);

        } else if ("cancel".equals(type)) {
            String hashKey = "Match:" + gameType;
            Object storedRecipient = redis.opsForHash().get(hashKey, email);
            if (storedRecipient == null)
                return;

            String[] values = storedRecipient.toString().split(":", 3);
            if (values.length != 3) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "malformed challenge");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }
            if (!values[0].equals(email)) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "This challenge was not addressed to you");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }
            if (!values[1].equals(baseTime)) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "Error");
                res.put("message", "Base time not valid !");
                message.convertAndSendToUser(email, "/topic/notification", res);
                return;
            }

            redis.opsForHash().delete(hashKey, email);
            Map<String, String> response = new HashMap<>();
            response.put("status", "CANCEL");
            response.put("message", "Rematch");
            message.convertAndSendToUser(email, "/queue/matchmaking", response);
            message.convertAndSendToUser(reciever.getEmail(), "/queue/matchmaking", response);
        }

    }

    @MessageMapping("/friends")
    @Transactional
    public void sendFriendRequest(Principal principal, Map<String, String> msg) {
        String SenderEmail = principal.getName();
        Users Sender = userRepo.findFirstByEmail(SenderEmail);
        Users Reciver = userRepo.findFirstByUsername(msg.get("username"));
        Map<String, String> res = new HashMap<>();

        if (Sender == null || Reciver == null) {
            res.put("status", "Error");
            res.put("message", "pls make sure to send a username!");
            message.convertAndSendToUser(SenderEmail, "/topic/notification", res);
            return;
        }
        if (Sender.getUserId().equals(Reciver.getUserId())) {
            res.put("status", "Error");
            res.put("message", "You can't be friends with yourself!");
            message.convertAndSendToUser(SenderEmail, "/topic/notification", res);
            return;
        }

        Long minUserId = Math.min(Sender.getUserId(), Reciver.getUserId());
        Long maxUserId = Math.max(Sender.getUserId(), Reciver.getUserId());
        String lockKey = "Lock:Friends:" + minUserId + ":" + maxUserId;
        RLock lock = redissonClient.getLock(lockKey);
        boolean acquired = false;
        try {
            acquired = lock.tryLock(2, 10, TimeUnit.SECONDS);
            if (!acquired) {
                res.put("status", "Error");
                res.put("message", "Server is busy, pls wait and try again!");
                message.convertAndSendToUser(SenderEmail, "/topic/notification", res);
                return;
            }

            Optional<Friends> friendsOne = friendsRepo.findBySenderIdAndRecieverId(Sender.getUserId(),
                    Reciver.getUserId());
            Optional<Friends> friendsTwo = friendsRepo.findBySenderIdAndRecieverId(Reciver.getUserId(),
                    Sender.getUserId());

            if (friendsOne != null && !friendsOne.isEmpty()) {

                res.put("status", "Error");
                res.put("message", "You're aleardy a freinds with this user");
                message.convertAndSendToUser(SenderEmail, "/topic/notification", res);
                return;
            } else if (friendsTwo != null && !friendsTwo.isEmpty()) {

                res.put("status", "Error");
                res.put("message", "You're aleardy a freinds with this user");
                message.convertAndSendToUser(SenderEmail, "/topic/notification", res);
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
            newNotification.setMessage(Sender.getUsername() + " send you a friend request");
            newNotification.setType("friendRequest");
            newNotification.setSender(Sender.getUsername());
            notiRepo.save(newNotification);

            res.put("type", "friendRequest");
            res.put("user", Sender.getUsername());
            res.put("message", newNotification.getMessage());
            message.convertAndSendToUser(Reciver.getEmail(), "/topic/notification", res);
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, String> response = new HashMap<>();
            response.put("status", "Error");
            response.put("massage", "Something is worng !");
            message.convertAndSendToUser(principal.getName(), "/topic/notification", response);
            return;
        } finally {
            if (acquired && lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }

    @MessageMapping("/chat")
    public void chat(Principal principal, Map<String, Object> data) {
        String email = principal.getName();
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
                Users SenderUser = userRepo.findFirstByEmail(email);

                if (reciverUser == null || SenderUser == null) {
                    return;
                }

                Friends room = friendsRepo.findById(roomId).orElseThrow(() -> new Exception("No friends found"));
                if (room != null) {
                    if (!room.getStatus().equals("friends")) {

                        Map<String, Object> Notification = new HashMap<>();

                        Notification.put("type", "message");
                        Notification.put("user", SenderUser.getUsername());
                        Notification.put("message", "Something is Wrong !");
                        message.convertAndSendToUser(reciverUser.getEmail(), "/topic/notification", Notification);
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
                        res.put("sender", SenderUser.getUsername());
                        res.put("reciever", reciverUser.getUsername());
                        res.put("message", msg);
                        res.put("id", roomId);
                        res.put("time", Timestamp.valueOf(now));

                        Notification newNotification = new Notification();
                        newNotification.setPlayerId(reciverUser.getUserId());
                        newNotification.setIsRead(false);
                        newNotification.setMessage("You have new message from " + SenderUser.getUsername());
                        newNotification.setType("message");
                        newNotification.setSender(SenderUser.getUsername());
                        notiRepo.save(newNotification);

                        Optional<Friends> optionalFriends = friendsRepo.findById(roomId);
                        if (optionalFriends != null && !optionalFriends.isEmpty()) {
                            Friends friends = optionalFriends.get();
                            friends.setUpdateAt(Timestamp.valueOf(now));
                            friendsRepo.save(friends);
                        }

                        Map<String, Object> Notification = new HashMap<>();

                        Notification.put("type", "message");
                        Notification.put("user", SenderUser.getUsername());
                        Notification.put("message", newNotification.getMessage());
                        message.convertAndSendToUser(reciverUser.getEmail(), "/topic/notification", Notification);

                        message.convertAndSendToUser(reciverUser.getEmail(), "/topic/chat", res);
                        message.convertAndSendToUser(email, "/topic/chat", res);
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, Object> Notification = new HashMap<>();

            Notification.put("status", "Error");
            Notification.put("message", "Something wrong happend!");
            message.convertAndSendToUser(email, "/topic/notification", Notification);
        }

    }

    @MessageMapping("/heartbeat")
    public void heartBeat(Principal principal, Object data) {
        String OnlinePlayers = "Online:Players";
        String email = principal.getName();

        Users user = userRepo.findFirstByEmail(email);
        if (user == null)
            return;

        String username = user.getUsername();

        if (username == null)
            return;

        redis.opsForZSet().add(OnlinePlayers, email, System.currentTimeMillis());

        Long userId = user.getUserId();

        for (Games g : gameRepo.findAllPlayingGameByPlayerId(userId)) {
            String color = g.getWhiteId().equals(userId) ? "white" : "black";
            String offlineKey = color + ":" + g.getGameId() + ":" + g.getGameType();

            Long removed = redis.opsForZSet().remove("Offline:Players", offlineKey);
            if (removed != null && removed > 0) {
                Map<String, String> back = new HashMap<>();
                back.put("status", "connected");
                back.put("username", user.getUsername());
                back.put("player", color);
                message.convertAndSend(
                        "/topic/game/" + g.getGameType() + "/" + g.getGameId() + "/status", back);
            }
        }

        Long size = redis.opsForZSet().size(OnlinePlayers);

        Map<String, Object> count = new HashMap<>();
        count.put("count", size);
        message.convertAndSend("/topic/online", count);

        Map<String, String> res = new HashMap<>();

        res.put("status", "online");
        message.convertAndSend("/topic/online/" + username, res);

    }

}