package com.ft_chess.ft_trans.services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Moves;
import com.ft_chess.ft_trans.events.websocketEvents;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.MoveRepository;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.github.bhlangonijr.chesslib.Side;
import com.github.bhlangonijr.chesslib.game.Game;

// import ch.qos.logback.core.util.Duration;
import lombok.AllArgsConstructor;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Map.Entry;
import java.util.Set;
import java.time.LocalDateTime;
import java.time.temporal.Temporal;
import java.time.Duration;

import javax.swing.text.html.parser.Entity;

import org.springframework.data.redis.core.Cursor;
import org.springframework.data.redis.core.ScanOptions;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.expression.spel.ast.OpGE;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

@Service
@EnableScheduling
@AllArgsConstructor
public class traceGame {

    private final SimpMessagingTemplate message;
    private final StringRedisTemplate redis;
    private final GameRepo gameRepo;
    private final UserRepo userRepo;
    private final MoveRepository moveRepo;
    private final chessRules chess;
    private final websocketEvents event;
    private final EloRepo eloRepo;
    private final RatingService ratingService;
    private Map<String, Integer> lastCount = new HashMap<String, Integer>();

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void tracePlayers() {
        long timeNow = System.currentTimeMillis();
        long TimeOut = 30000;
        String OfflineKey = "Offline:Players";

        Set<String> allOfflinePlayers = redis.opsForZSet().rangeByScore(OfflineKey, 0, timeNow - TimeOut);
        if (allOfflinePlayers == null || allOfflinePlayers.isEmpty())
            return;

        for (String player : allOfflinePlayers) { // player => "color : gameId : game type" => "white:1:rapid";

            try {
                Map<String, String> res = new HashMap<>();

                String color = player.split(":")[0];
                Long gameId = Long.parseLong(player.split(":")[1]);
                String gameType = player.split(":")[2];
                String gameKey = "Games:" + gameType + ":" + gameId;

                Map<Object, Object> gameRaw = redis.opsForHash().entries(gameKey);
                if (gameRaw != null && !gameRaw.isEmpty()) {
                    if (color.equals("white")) {

                        Long winnerId = Long.parseLong(gameRaw.get("blackId").toString());
                        Long loserId = Long.parseLong(gameRaw.get("whiteId").toString());

                        ratingService.WinnerRating(winnerId, loserId, gameId, "black", gameType, gameRaw);

                        Games game = gameRepo.findByGameId(gameId)
                                .orElseThrow(() -> new IllegalStateException("No game Found in DB!!!"));
                        game.setResult("black win");
                        game.setReason("resign");
                        game.setStatus("FINISHED");
                        game.setMessage("Opponent has fled. Victory by default.");
                        gameRepo.save(game);
                        res.put("status", "FINISHED");

                        // int Welo = (int) eloRepo.findByKeyPlayerIdAndKeyRatingType(loserId, gameType)
                        // .orElseThrow(() -> new IllegalStateException("No elo in
                        // DB!!!")).getRatingValue();
                        // int Belo = (int) eloRepo.findByKeyPlayerIdAndKeyRatingType(winnerId,
                        // gameType)
                        // .orElseThrow(() -> new IllegalStateException("No elo in
                        // DB!!!!")).getRatingValue();

                        // res.put("Welo", String.valueOf(Welo));
                        // res.put("Belo", String.valueOf(Belo));
                        res.put("message", "Opponent has fled. Victory by default.");

                        message.convertAndSend("/topic/game/" + gameId + "/status", res);
                        redis.unlink(gameKey);
                        redis.unlink("Moves:" + gameType + ":" + gameId);
                        redis.unlink("Moves:" + gameType + ":" + gameId + ":SAN");
                    } else if (color.equals("black")) {

                        Long winnerId = Long.parseLong(gameRaw.get("whiteId").toString());
                        Long loserId = Long.parseLong(gameRaw.get("blackId").toString());

                        ratingService.WinnerRating(winnerId, loserId, gameId, "white", gameType, gameRaw);

                        Games game = gameRepo.findByGameId(gameId)
                                .orElseThrow(() -> new IllegalStateException("No game Found in DB!!!"));
                        game.setResult("white win");
                        game.setReason("resign");
                        game.setStatus("FINISHED");
                        game.setMessage("Opponent has fled. Victory by default.");
                        gameRepo.save(game);
                        res.put("status", "FINISHED");

                        // int Welo = (int) eloRepo.findByKeyPlayerIdAndKeyRatingType(winnerId,
                        // gameType)
                        // .orElseThrow(() -> new IllegalStateException("No elo in
                        // DB!!!")).getRatingValue();
                        // int Belo = (int) eloRepo.findByKeyPlayerIdAndKeyRatingType(loserId, gameType)
                        // .orElseThrow(() -> new IllegalStateException("No elo in
                        // DB!!!!")).getRatingValue();

                        // res.put("Welo", String.valueOf(Welo));
                        // res.put("Belo", String.valueOf(Belo));
                        res.put("message", "Opponent has fled. Victory by default.");
                        message.convertAndSend("/topic/game/" + gameId + "/status", res);
                        redis.unlink(gameKey);
                        redis.unlink("Moves:" + gameType + ":" + gameId);
                        redis.unlink("Moves:" + gameType + ":" + gameId + ":SAN");
                    }
                }

                redis.opsForZSet().remove(OfflineKey, player);
            } catch (IllegalStateException e) {
                // System.out.println(e);
            }
        }

        // if (allOnlinePlayers == null || allOnlinePlayers.isEmpty())
        // return ;
        // for (String user : allOnlinePlayers) {
        // System.out.println("This Is Online player ==> " + user);
        // res.put("status", "online");
        // // res.put("timeMil", )
        // message.convertAndSend("/topic/online/" + user, res);
        // }

        // try (Cursor<String> offline = redis
        // .scan(ScanOptions.scanOptions().match("Offline:users:*").count(1000).build()))
        // {
        // while (offline.hasNext()) {
        // String key = offline.next();
        // // String gameId = key.split(":")[2];

        // Map<Object, Object> offlinePlayer = redis.opsForHash().entries(key);

        // offlinePlayer.forEach((userId, time) -> {
        // // long disconnectTime = Long.parseLong(time.toString());
        // // if (timeNow - disconnectTime >= TimeOut) {
        // // List<Games> games = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId),
        // // "PLAYING");
        // // if (!games.isEmpty()) {
        // // Games theGame = games.get(0);
        // // theGame.setStatus("FINISHED");
        // // Map<Object, Object> redisGame = redis.opsForHash().entries()
        // // }
        // // }
        // String gameId = userId.toString().split(":")[0];
        // String colore = userId.toString().split(":")[1];
        // long disconnectTime = Long.parseLong(time.toString());
        // if (timeNow - disconnectTime >= TimeOut) {
        // try {
        // Games game = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId),
        // "PLAYING")
        // .orElseThrow(() -> new IllegalStateException("No game are found in DB!!!"));

        // game.setStatus("FINISHED");
        // game.setResult(colore + " win");
        // gameRepo.save(game);
        // String Gamekey = "Games:" + game.getGameType() + ":" + gameId;
        // String MoveKey = "Moves:" + game.getGameType() + ":" + gameId;
        // Map<String, String> res = new HashMap<>();

        // if (colore.equals("white")) {
        // res.put("winner",
        // redis.opsForHash().get(Gamekey, "white")
        // .toString());
        // ratingService.WinnerRating(game.getWhiteId(), game.getBlackId(),
        // game.getGameId(), "white",
        // game.getGameType());
        // } else {
        // res.put("winner", redis.opsForHash().get(Gamekey, "black").toString());
        // ratingService.WinnerRating(game.getBlackId(), game.getWhiteId(),
        // game.getGameId(), "black", game.getGameType());
        // }
        // res.put("status", "FINISHED");
        // int Welo = (int) eloRepo
        // .findByKeyPlayerIdAndKeyRatingType(game.getWhiteId(),
        // game.getGameType())
        // .orElseThrow(() -> new IllegalStateException("No elo in
        // DB!!!")).getRatingValue();

        // int Belo = (int) eloRepo
        // .findByKeyPlayerIdAndKeyRatingType(game.getBlackId(),
        // game.getGameType())
        // .orElseThrow(() -> new IllegalStateException("No elo in
        // DB!!!")).getRatingValue();

        // res.put("Welo", String.valueOf(Welo));
        // res.put("Belo", String.valueOf(Belo));
        // res.put("message", "Opponent has fled. Victory by default.");
        // message.convertAndSend("/topic/game/" + gameId + "/status", res);
        // redis.unlink(key);
        // } catch (IllegalStateException e) {

        // }
        // }

        // });
        // }
        // }

    }

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void gameStatus() {
        List<Games> allGames = gameRepo.findByStatus("PLAYING");
        if (allGames == null || allGames.isEmpty())
            return;
        for (Games game : allGames) {
            // List<Moves> allMoves = moveRepo.findByGameIdOrderByMoveId(game.getGameId());
            // List<Moves> allMoves = moveRepo.findByGameIdOrderByMoveId(game.getGameId());

            String GameKey = "Games:" + game.getGameType() + ":" + game.getGameId();
            String MoveKey = "Moves:" + game.getGameType() + ":" + game.getGameId();
            String MoveHistoryKey = MoveKey + ":SAN";

            Map<Object, Object> redisGame = redis.opsForHash().entries(GameKey);
            Map<Object, Object> redisMoves = redis.opsForHash().entries(MoveKey);

            if (redisMoves == null || redisMoves.isEmpty())
                continue;

            // System.out.println("====> turn ==> " +
            // redisMoves.get("FEN").toString().split(" ")[1]);
            String turn = redisMoves.get("FEN").toString().split(" ")[1];

            // Long diff = Duration.between(redisMoves.get("time"),
            // LocalDateTime.now()).toMillis();
            Long diff = System.currentTimeMillis() - Long.parseLong(redisMoves.get("time").toString());
            String Winner = null;
            Long remind;

            // if (sideMove == Side.BLACK) {
            if ("b".equals(turn)) {
                Winner = "white";
                remind = Long.parseLong(redisMoves.get("blackTime").toString()) - diff;
                System.out.println("Black Time is ==> " + remind);
            } else {
                Winner = "black";
                remind = Long.parseLong(redisMoves.get("whiteTime").toString()) - diff;
                System.out.println("White Time is ==> " + remind);
            }
            if (remind <= 0) {
                boolean isLocked = redis.opsForValue().setIfAbsent("Lock:" + GameKey.split(":")[2], "Lock",
                        Duration.ofMillis(500));
                if (Boolean.FALSE.equals(isLocked))
                    continue;

                try {
                    remind = (long) 0;
                    game.setStatus("FINISHED");
                    Moves lastMove = moveRepo.findTopByGameIdOrderByMoveIdDesc(game.getGameId());
                    if (lastMove == null) {
                        redis.unlink("Lock:" + GameKey.split(":")[2]);
                        continue;
                    }
                    Map<String, String> response = new HashMap<>();
                    if ("white".equals(Winner)) {
                        game.setResult("white win");
                        game.setMessage("Time depleted. White wins.");

                        lastMove.setBlackTime(remind);

                        response.put("message", "Time depleted. White wins.");
                        Map<String, Double> res = ratingService.WinnerRating(
                                Long.parseLong(redisGame.get("whiteId").toString()),
                                Long.parseLong(redisGame.get("blackId").toString()), game.getGameId(), "white",
                                game.getGameType(), redisGame);

                        response.put("wtime", redisMoves.get("whiteTime").toString());
                        response.put("btime", "0");
                        // response.put("welo", res.get("white").toString());
                        // response.put("belo", res.get("black").toString());
                    } else {
                        game.setResult("black win");
                        game.setMessage("Clock frozen. Black emerges victorious.");

                        lastMove.setWhiteTime(remind);

                        response.put("message", "Clock frozen. Black emerges victorious.");
                        Map<String, Double> res = ratingService.WinnerRating(
                                Long.parseLong(redisGame.get("blackId").toString()),
                                Long.parseLong(redisGame.get("whiteId").toString()), game.getGameId(), "black",
                                game.getGameType(), redisGame);

                        response.put("btime", lastMove.getBlackTime().toString());
                        response.put("wtime", remind.toString());
                        // response.put("welo", res.get("white").toString());
                        // response.put("belo", res.get("black").toString());
                    }
                    response.put("status", "FINISHED");
                    response.put("id", game.getGameId().toString());
                    response.put("winner", redis.opsForHash().get(GameKey, Winner).toString());

                    message.convertAndSend("/topic/game/" + game.getGameType() + "/" + game.getGameId() + "/status",
                            response);
                    gameRepo.save(game);
                    moveRepo.save(lastMove);

                    redis.unlink(GameKey);
                    redis.unlink(MoveKey);
                    redis.unlink(MoveHistoryKey);
                } finally {
                    redis.unlink("Lock:" + GameKey.split(":")[2]);
                }
            }
        }
    }

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void traceSpectators() {
        List<Games> allGames = gameRepo.findByStatus("PLAYING");

        // I should to get the users who playing and remove it from the count, because
        // if the some player quite from the game it counted!!!!!!!

        // now I should to move playing games to redis
        Map<String, String> res = new HashMap<>();

        if (allGames != null && !allGames.isEmpty()) {

            for (Games game : allGames) {

                String gameType = game.getGameType();
                String gameId = game.getGameId().toString();
                String SpctitorKey = "spctatore:" + gameType+ ":" + gameId;

                Long count = redis.opsForSet().size(SpctitorKey);
                if (count != null && count > 0) {
                    res.put("status", "spectators");
                    res.put("count", count.toString());
                    message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);
                }

                // /topic/game/rapid/111/move
                // Integer count = event.getCount("/topic/game/" + game.getGameType() + "/" + game.getGameId() + "/move");
                // System.out.println("Count is ==> " + count);
                // if (count == null)
                //     count = 0;

                // Integer num = Math.max(0, count - 2);
                // // if (count != 0) {
                // if (lastCount.containsKey(game.getGameId().toString())) {
                //     if (lastCount.get(game.getGameId().toString()) != count) {
                //         lastCount.put(game.getGameId().toString(), count);
                //         Map<String, String> res = new HashMap<>();
                //         res.put("status", "spectators");
                //         res.put("count", num.toString());
                //         message.convertAndSend("/topic/game/" + game.getGameType() + "/" + game.getGameId() + "/status",
                //                 res);
                //     }
                // } else if (count != 0) {
                //     lastCount.put(game.getGameId().toString(), count);
                //     Map<String, String> res = new HashMap<>();
                //     res.put("status", "spectators");
                //     res.put("count", num.toString());
                //     message.convertAndSend("/topic/game/" + game.getGameType() + "/" + game.getGameId() + "/status",
                //             res);
                // }
                // }
            }
        }

    }

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void endGameIfNoMove() {

        List<Games> allWiatingGames = gameRepo.findByStatus("WAITING");
        if (allWiatingGames != null && !allWiatingGames.isEmpty()) {
            for (int i = 0; i < allWiatingGames.size(); i++) {
                Games wiatingGame = allWiatingGames.get(i);
                Long gameId = wiatingGame.getGameId();
                LocalDateTime starTime = wiatingGame.getTimeStamp();
                Long timout = Duration.between(starTime, LocalDateTime.now()).toSeconds();

                if (timout >= 10) {
                    Map<String, String> res = new HashMap<>();
                    Long resTime = Math.abs(timout - 40);

                    res.put("status", "autoAbort");
                    res.put("time", resTime.toString());
                    System.out.println("waitingGame => " + wiatingGame.getGameType());
                    message.convertAndSend("/topic/game/" + wiatingGame.getGameType() + "/" + gameId + "/status", res);
                }
                if (timout >= 40) {
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "ABORTED");
                    res.put("message", "The game is Aborted");
                    message.convertAndSend("/topic/game/" + wiatingGame.getGameType() + "/" + gameId + "/status", res);
                    gameRepo.deleteById(gameId);
                    redis.unlink("Games:" + wiatingGame.getGameType() + ":" + gameId);
                }
            }
        }
    }

}
