package com.ft_chess.ft_trans.services;

import org.springframework.stereotype.Service;

import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Moves;
import com.ft_chess.ft_trans.events.websocketEvents;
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

import java.time.Duration;

import javax.swing.text.html.parser.Entity;

import org.springframework.data.redis.core.Cursor;
import org.springframework.data.redis.core.ScanOptions;
import org.springframework.data.redis.core.StringRedisTemplate;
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
    private Map<String, Integer> lastCount = new HashMap<String, Integer>();

    @Scheduled(fixedDelay = 1000)
    public void tracePlayers() {
        // Cursor<String> offline =
        // redis.scan(ScanOptions.scanOptions().match("Offline:users:*")
        // .count(100).build());

        try (Cursor<String> offline = redis
                .scan(ScanOptions.scanOptions().match("Offline:users:*").count(1000).build())) {
            // Set<Long> usersId = new HashSet<>();
            while (offline.hasNext()) {
                String key = new String(offline.next());
                // String colore = key.replace("Offline:users:", "");
                Map<Object, Object> values = redis.opsForHash().entries(key);
                if (values != null && !values.isEmpty()) {
                    values.forEach((fild, value) -> {
                        Long timeout = redis.opsForHash().increment(key, fild, -1);
                        String[] fileds = fild.toString().split(":");
                        String gameId = fileds[0];
                        String colore = fileds[1];

                        // List<Games> allGames = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId), "PLAYING");

                        Map<String, String> response = new HashMap<>();
                        response.put("status", "disconnect");
                        response.put("player", colore);
                        response.put("time", timeout.toString());
                        if (timeout > 0)
                            message.convertAndSend("/topic/game/" + gameId + "/status", response);

                        if (timeout <= 0) {
                            // code to end the game and set the opponet win

                            List<Games> games = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId), "PLAYING");
                            if (games != null && !games.isEmpty()) {
                                Games theGame = games.get(0);
                                theGame.setStatus("FINISHED");
                                if (colore.equals("white"))
                                    theGame.setResult("black win");
                                else
                                    theGame.setResult("white win");
                                gameRepo.save(theGame);
                            }


                            redis.opsForHash().delete(key, fild);
                            Map<String, String> res = new HashMap<>();
                            res.put("status", "FINISHED");
                            if (colore.equals("white"))
                                res.put("winner", "black");
                            else
                                res.put("winner", "white");
                            message.convertAndSend("/topic/game/" + gameId + "/status", res);
                        }

                    });
                }
                // // usersId.add(Long.parseLong(userId));
                // List<Games> blackGames =
                // gameRepo.findByBlackIdAndStatus(Long.parseLong(userId), "PLAYING");
                // List<Games> whiteGames =
                // gameRepo.findByWhiteIdAndStatus(Long.parseLong(userId), "PLAYING");
                // if (blackGames != null && !blackGames.isEmpty()) {
                // Games black = blackGames.get(0);
                // String sTimeout = redis.opsForValue().get(key);
                // long timeout = Long.parseLong(sTimeout) - 1;
                // redis.opsForValue().set(key, Long.toString(timeout));

                // Map<String, String> response = new HashMap<>();
                // response.put("status", "disconnect");
                // response.put("player", "black");
                // response.put("time", Long.toString(timeout));

                // message.convertAndSend("/topic/game/" + black.getGameId() + "/status",
                // response);
                // continue;
                // }
                // if (whiteGames != null && !whiteGames.isEmpty()) {
                // Games white = whiteGames.get(0);
                // String stimeout = redis.opsForValue().get(key);
                // long timeout = Long.parseLong(stimeout) - 1;
                // redis.opsForValue().set(key, Long.toString(timeout));

                // Map<String, String> response = new HashMap<>();
                // response.put("status", "disconnect");
                // response.put("player", "white");
                // response.put("time", Long.toString(timeout));

                // message.convertAndSend("/topic/game/" + white.getGameId() + "/status",
                // response);
                // continue;
                // }
            }
        }

        // for (Long id : usersId) {
        // List<Games> blackGames = gameRepo.findByBlackIdAndStatus(id, "PLAYING");
        // List<Games> whiteGames = gameRepo.findByWhiteIdAndStatus(id, "PLAYING");
        // if (blackGames != null && !blackGames.isEmpty()) {
        // Games black = blackGames.get(0);

        // }

        // }
    }

    @Scheduled(fixedDelay = 1000)
    public void gameStatus() {
        List<Games> allGames = gameRepo.findByStatus("PLAYING");
        if (allGames == null || allGames.isEmpty())
            return ;
        for (Games game: allGames) {
            List<Moves> allMoves = moveRepo.findByGameId(game.getGameId());
            if (allMoves == null || allMoves.isEmpty())
                continue ;
            Moves lastMove = allMoves.get(allMoves.size() - 1);

            Side sideMove = chess.getSideMove(lastMove.getFen());
            
            Long diff = Duration.between(lastMove.getTimeStamp(), LocalDateTime.now()).toMillis();
            System.out.println(sideMove);
            String Winner = null;
            Long remind;

            if (sideMove == Side.BLACK) {
                Winner = "white";
                remind = lastMove.getBlackTime() - diff;
            }
            else {
                Winner = "black";
                remind = lastMove.getWhiteTime() - diff;
            }
            System.out.println("the remind is ==> " + remind);
            if (remind <= 0) {
                remind = (long) 0;
                game.setStatus("FINISHED");
                String winnerTime = null;
                String loserTime = null;
                // Moves setLastmove = new Moves();
                // setLastmove.setBlackCapture(lastMove.getBlackCapture());
                // setLastmove.setFen(lastMove.getFen());
                // setLastmove.setGameId(lastMove.getGameId());
                // setLastmove.setMoveFrom(lastMove.mv);
                if ("white".equals(Winner)) {
                    game.setResult("white win");
                    lastMove.setBlackTime(remind);
                }
                else {
                    game.setResult("black win");
                    lastMove.setWhiteTime(remind);
                }
                gameRepo.save(game);
                moveRepo.save(lastMove);
                Map<String, String> response = new HashMap<>();
                response.put("status", "FINISHED");
                response.put("id", game.getGameId().toString());
                response.put("winner", Winner);
                response.put("reason", "time");
                
                if (Winner.equals("white")) {
                    response.put("wtime", lastMove.getWhiteTime().toString());
                    // response.put("btime", "0"); // replace it to remind !!!!!
                    response.put("btime", remind.toString()); // replace it to remind !!!!!
                }
                else {
                    response.put("btime", lastMove.getBlackTime().toString());
                    // response.put("wtime", "0"); // replace it !!!!!!
                    response.put("wtime", remind.toString()); // replace it !!!!!!
                }

                System.out.println("I send the message to front end ==>");
                System.out.println(game.getGameId());
                message.convertAndSend("/topic/game/" + game.getGameId() + "/status", response);
            }
        }
    }

    @Scheduled(fixedDelay = 1000)
    public void traceSpectators() {
        List<Games> allGames = gameRepo.findByStatus("PLAYING");

        // I should to get the users who playing and remove it from the count, because if the some player quite from the game it counted!!!!!!!

        // now I should to move playing games to redis

        if (allGames != null && !allGames.isEmpty()) {

            for (Games game : allGames) {
                Integer count = event.getCount("/topic/game/" + game.getGameId() + "/move");
                System.out.println("===============" + lastCount);
                if (count == null)
                    count = 0;
                // if (count != 0) {
                if (lastCount.containsKey(game.getGameId().toString())) {
                    if (lastCount.get(game.getGameId().toString()) != count) {
                        lastCount.put(game.getGameId().toString(), count);
                        Map<String, String> res = new HashMap<>();
                        res.put("status", "spectators");
                        res.put("count", count.toString());
                        message.convertAndSend("/topic/game/" + game.getGameId() + "/status", res);
                    }
                }
                else if (count != 0) {
                    lastCount.put(game.getGameId().toString(), count);
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "spectators");
                    res.put("count", count.toString());
                    message.convertAndSend("/topic/game/" + game.getGameId() + "/status", res);
                }
                // }
            }
        }

    }

    // I should to send time afer every move note as 
    // schedule task !!!!!!!!

    // @Scheduled(fixedDelay = 500)
    // public void playerTime() {
    //     List<Games> allGames = gameRepo.findByStatus("PLAYING");
    //     if (allGames == null || allGames.isEmpty())
    //         return ;
    //     for (int i = 0; i < allGames.size(); i++) {
    //         Games game = allGames.get(i);
    //         List<Moves> allMoves = moveRepo.findByGameId(game.getGameId());
    //         if (allMoves == null || allMoves.isEmpty())
    //             continue ;
    //         Moves LastMove = allMoves.get(allMoves.size() - 1);
    //         Side lastPlayer = chess.getSideMove(LastMove.getFen());
    //         Long diff = Duration.between(LastMove.getTimeStamp(), LocalDateTime.now()).toMillis();
    //         Long blackTime = LastMove.getBlackTime();
    //         Long whiteTime = LastMove.getWhiteTime();
    //         String player;
    //         String time;
    //         if (lastPlayer == Side.WHITE) {
    //             whiteTime = whiteTime - diff;
    //             player = "w";
    //             time = whiteTime.toString();
    //         }
    //         else {
    //             blackTime = blackTime - diff;
    //             player = "b";
    //             time = blackTime.toString();
    //         }
    //         Map<String, String> response = new HashMap<>();
    //         response.put("Status", "PLAYING");
    //         response.put("id", game.getGameId().toString());
    //         response.put("player", player);
    //         response.put("time", time);
    //         message.convertAndSend("/topic/game/" + game.getGameId() + "/status", response);
    //     }
    // }
    
}
