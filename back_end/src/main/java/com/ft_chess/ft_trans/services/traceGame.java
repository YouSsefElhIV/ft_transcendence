package com.ft_chess.ft_trans.services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Moves;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.MoveRepository;

import lombok.AllArgsConstructor;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.time.LocalDateTime;
import java.time.Duration;


import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations.TypedTuple;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

@Service
@EnableScheduling
@AllArgsConstructor
public class traceGame {

    private final SimpMessagingTemplate message;
    private final StringRedisTemplate redis;
    private final GameRepo gameRepo;
    private final MoveRepository moveRepo;
    private final RatingService ratingService;
    private final RedissonClient redissonClient;
    private final UserRepo userRepo;

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void tracePlayers() {
        long timeNow = System.currentTimeMillis();
        long TimeOut = 30000;
        String OfflineKey = "Offline:Players";

        Set<String> allOfflinePlayers = redis.opsForZSet().rangeByScore(OfflineKey, 0, timeNow - TimeOut);

        if (allOfflinePlayers == null || allOfflinePlayers.isEmpty())
            return;

        for (String player : allOfflinePlayers) {

            String[] parts = player.split(":");
            if (parts.length != 3) {
                redis.opsForZSet().remove(OfflineKey, player);
                continue;
            }

            String color = parts[0];
            Long gameId = Long.parseLong(parts[1]);
            String gameType = parts[2];
            String gameKey = "Games:" + gameType + ":" + gameId;
            String lockKey = "Lock:" + gameType + ":" + gameId;
            RLock lock = redissonClient.getLock(lockKey);
            boolean acquired = false;

            try {
                acquired = lock.tryLock(500, TimeUnit.MILLISECONDS);
                if (Boolean.FALSE.equals(acquired))
                    continue;

                Map<String, String> res = new HashMap<>();

                Map<Object, Object> gameRaw = redis.opsForHash().entries(gameKey);
                if (gameRaw != null && !gameRaw.isEmpty()) {

                    String MoveKey = "Moves:" + gameType + ":" + gameId;
                    Map<Object, Object> moveRedis = redis.opsForHash().entries(MoveKey);
                    long btime = 600000;
                    long wtime = 600000;
                    long timenow = 0;
                    if (moveRedis.containsKey("time")) {
                        Long lastMove = Long.parseLong(moveRedis.get("time").toString());
                        timenow = System.currentTimeMillis() - lastMove;
                    } else {
                        timenow = Duration
                                .between(LocalDateTime.parse(gameRaw.get("gameTime").toString()), LocalDateTime.now())
                                .toMillis();
                    }
                    if (color.equals("white")) {

                        Long prevBTime = moveRedis.containsKey("blackTime")
                                ? Long.parseLong(moveRedis.get("blackTime").toString())
                                : Long.parseLong(gameRaw.get("blackTime").toString());
                        Long prevWTime = moveRedis.containsKey("whiteTime")
                                ? Long.parseLong(moveRedis.get("whiteTime").toString())
                                : Long.parseLong(gameRaw.get("whiteTime").toString());

                        wtime = Math.max(0, prevWTime - timenow);
                        btime = prevBTime;

                        Long winnerId = Long.parseLong(gameRaw.get("blackId").toString());
                        Long loserId = Long.parseLong(gameRaw.get("whiteId").toString());

                        ratingService.WinnerRating(winnerId, loserId, gameId, "black", gameType, gameRaw);

                        Games game = gameRepo.findByGameId(gameId)
                                .orElseThrow(() -> new IllegalStateException("No game Found in DB!!!"));
                        game.setResult("black win");
                        game.setReason("resign");
                        game.setStatus("FINISHED");
                        game.setMessage("Opponent has fled. Victory by default.");
                        game.setBlackTime(btime);
                        game.setWhiteTime(wtime);
                        gameRepo.save(game);
                        res.put("status", "FINISHED");

                        res.put("message", "Opponent has fled. Victory by default.");
                        res.put("wtime", String.valueOf(wtime));
                        res.put("btime", String.valueOf(btime));

                        res.put("winner", gameRaw.get("black").toString());

                        message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);
                        redis.unlink(gameKey);
                        redis.unlink("Moves:" + gameType + ":" + gameId);
                        redis.unlink("Moves:" + gameType + ":" + gameId + ":SAN");
                        redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
                    } else if (color.equals("black")) {

                        Long prevBTime = moveRedis.containsKey("blackTime")
                                ? Long.parseLong(moveRedis.get("blackTime").toString())
                                : Long.parseLong(gameRaw.get("blackTime").toString());
                        Long prevWTime = moveRedis.containsKey("whiteTime")
                                ? Long.parseLong(moveRedis.get("whiteTime").toString())
                                : Long.parseLong(gameRaw.get("whiteTime").toString());

                        btime = Math.max(0, prevBTime - timenow);
                        wtime = prevWTime;

                        Long winnerId = Long.parseLong(gameRaw.get("whiteId").toString());
                        Long loserId = Long.parseLong(gameRaw.get("blackId").toString());

                        ratingService.WinnerRating(winnerId, loserId, gameId, "white", gameType, gameRaw);

                        Games game = gameRepo.findByGameId(gameId)
                                .orElseThrow(() -> new IllegalStateException("No game Found in DB!!!"));
                        game.setResult("white win");
                        game.setReason("resign");
                        game.setStatus("FINISHED");
                        game.setMessage("Opponent has fled. Victory by default.");

                        game.setBlackTime(btime);
                        game.setWhiteTime(wtime);
                        gameRepo.save(game);
                        res.put("status", "FINISHED");

                        res.put("message", "Opponent has fled. Victory by default.");
                        res.put("wtime", String.valueOf(wtime));
                        res.put("btime", String.valueOf(btime));
                        res.put("winner", gameRaw.get("white").toString());
                        message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);
                      
                      
                        redis.unlink(gameKey);
                        redis.unlink("Moves:" + gameType + ":" + gameId);
                        redis.unlink("Moves:" + gameType + ":" + gameId + ":SAN");
                        redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
                    }
                }

                redis.opsForZSet().remove(OfflineKey, player);
            } catch (InterruptedException e) {
                e.printStackTrace();
            } finally {
                if (acquired && lock.isHeldByCurrentThread()) {
                    lock.unlock();
                }
            }
        }

    }

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void gameStatus() {
        List<Games> allGames = gameRepo.findByStatus("PLAYING");
        if (allGames == null || allGames.isEmpty())
            return;
        for (Games game : allGames) {
          
          

            String GameKey = "Games:" + game.getGameType() + ":" + game.getGameId();
            String MoveKey = "Moves:" + game.getGameType() + ":" + game.getGameId();
            String MoveHistoryKey = MoveKey + ":SAN";
            String lockKey = "Lock:" + game.getGameType() + ":" + game.getGameId();
            RLock lock = redissonClient.getLock(lockKey);
            boolean acquired = false;

            Map<Object, Object> redisMoves = redis.opsForHash().entries(MoveKey);

            if (redisMoves == null || redisMoves.isEmpty())
                continue;

          
          
            String turn = redisMoves.get("FEN").toString().split(" ")[1];

          
          
            Long diff = System.currentTimeMillis() - Long.parseLong(redisMoves.get("time").toString());
            String Winner = null;
            Long remind;

          
            if ("b".equals(turn)) {
                Winner = "white";
                remind = Long.parseLong(redisMoves.get("blackTime").toString()) - diff;
            } else {
                Winner = "black";
                remind = Long.parseLong(redisMoves.get("whiteTime").toString()) - diff;
            }
            if (remind <= 0) {
              
              
              
              
              

                try {
                    acquired = lock.tryLock(500, TimeUnit.MILLISECONDS);
                    if (Boolean.FALSE.equals(acquired))
                        continue;
                    remind = (long) 0;
                    game.setStatus("FINISHED");
                    Moves lastMove = moveRepo.findTopByGameIdOrderByMoveIdDesc(game.getGameId());
                  
                  
                  
                  
                    Map<String, String> response = new HashMap<>();
                    if ("white".equals(Winner)) {
                        game.setResult("white win");
                        game.setMessage("Time depleted. White wins.");
                        game.setBlackTime((long) 0);
                        game.setWhiteTime(Long.parseLong(redisMoves.get("whiteTime").toString()));

                        lastMove.setBlackTime(remind);

                        response.put("message", "Time depleted. White wins.");

                        response.put("wtime", redisMoves.get("whiteTime").toString());
                        response.put("btime", "0");

                      
                      
                    } else {
                        game.setResult("black win");
                        game.setMessage("Clock frozen. Black emerges victorious.");

                        game.setWhiteTime((long) 0);
                        game.setBlackTime(Long.parseLong(redisMoves.get("blackTime").toString()));

                        lastMove.setWhiteTime(remind);

                        response.put("message", "Clock frozen. Black emerges victorious.");

                        response.put("btime", lastMove.getBlackTime().toString());
                        response.put("wtime", remind.toString());
                      
                      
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
                    redis.unlink("Games:" + game.getGameType() + ":" + game.getGameId() + ":moveCount");
                } catch (Exception e) {
                    e.printStackTrace();
                } finally {
                    if (acquired && lock.isHeldByCurrentThread())
                        lock.unlock();
                }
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
                if (!wiatingGame.getStatus().equals("WAITING")) {
                    continue;
                }
                Long gameId = wiatingGame.getGameId();

                LocalDateTime starTime = wiatingGame.getTimeStamp();
                Long timout = Duration.between(starTime, LocalDateTime.now()).toSeconds();
                String gameType = wiatingGame.getGameType();

                String lockKey = "Lock:" + gameType + ":" + gameId;
                RLock lock = redissonClient.getLock(lockKey);
                boolean acquired = false;

              
              
              
              

                try {
                    acquired = lock.tryLock(500, TimeUnit.MILLISECONDS);
                    if (Boolean.FALSE.equals(acquired))
                        continue;
                    if (timout >= 10) {
                        Map<String, String> res = new HashMap<>();
                        Long resTime = Math.abs(timout - 40);

                        res.put("status", "autoAbort");
                        res.put("time", resTime.toString());
                        message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);
                    }
                    if (timout >= 40) {
                        Map<String, String> res = new HashMap<>();
                        res.put("status", "ABORTED");
                        res.put("message", "The game is Aborted");
                        message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", res);
                        gameRepo.deleteById(gameId);
                      
                        redis.unlink("Games:" + gameType + ":" + gameId);
                        redis.unlink("Moves:" + gameType + ":" + gameId);
                        redis.unlink("Moves:" + gameType + ":" + gameId + ":SAN");
                      
                        redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                } finally {
                    if (acquired && lock.isHeldByCurrentThread())
                        lock.unlock();
                }
            }
        }
    }

    @Scheduled(fixedDelay = 5000)
    public void traceOnlineUsers() {
        String OnlinePlayers = "Online:Players";
        String OfflineKey = "Offline:Players";
        Set<TypedTuple<String>> queue = redis.opsForZSet().rangeWithScores(OnlinePlayers, 0, -1);

        List<TypedTuple<String>> list = new ArrayList<>(queue);

        for (TypedTuple<String> player : list) {
            String email = player.getValue();
            long time = player.getScore().longValue();
            long now = System.currentTimeMillis();
            String sessionKey = "session:" + email;

            Users user = userRepo.findFirstByEmail(email);
            if (user == null)
                continue ;

            long timeout = now - time;

            if (timeout >= 30000) {
                redis.opsForZSet().remove(OnlinePlayers, email);
                String value = redis.opsForValue().get(sessionKey);
                Map<String, String> res = new HashMap<>();

                res.put("status", "offline");
                message.convertAndSend("/topic/online/" + user.getUsername(), res);


                Map<String, Object> count = new HashMap<>();
                count.put("count", list.size() - 1);
                message.convertAndSend("/topic/online", count);

                if (value != null) {
                    String[] gameInfo = value.split(":");
                    String SpctitorKey = "spctatore:" + gameInfo[0] + ":" + gameInfo[1];

                    Long size = redis.opsForSet().remove(SpctitorKey, email);

                    Map<String, String> ret = new HashMap<>();

                    ret.put("status", "spectators");
                    ret.put("count", size.toString());
                    message.convertAndSend("/topic/game/" + gameInfo[0] + "/" + gameInfo[1] + "/status", ret);

                    redis.unlink(sessionKey);

                }
            

                // Users offlineUser = userRepo.findFirstByUsername(username);
                // if (offlineUser == null)
                //     return ;
                Long userId = user.getUserId();
                for (String type : List.of("rapid", "blitz", "bullet")) {
                    Set<String> members = redis.opsForZSet().range("Matchmaking:" + type, 0, -1);
                    if (members != null) {
                        String uidPrefix = userId.toString() + ":";
                        for (String m : members) {
                            if (m.startsWith(uidPrefix)) {
                                redis.opsForZSet().remove("Matchmaking:" + type, m);
                                redis.opsForHash().delete("Matchmaking:" + type + ":Time", m);
                            }
                        }
                    }
                    redis.opsForHash().delete("Matchmaking", userId.toString());

                    Object destuser = redis.opsForHash().get("Match:" + type, email);
                    if (destuser != null) {
                        Users challeng = userRepo.findFirstByEmail(destuser.toString());
                        if (challeng == null)
                            return ;

                        Map<String, Object> ret = new HashMap<>();
                        ret.put("status", "Error");
                        ret.put("message", "Challenge is Canceled !!!!");
                        message.convertAndSendToUser(challeng.getEmail(), "/topic/notification", ret);
                    }

                }

                List<Games> blackPlayerGames = gameRepo.findByBlackIdAndStatus(userId, "PLAYING");
                List<Games> whitePlayerGames = gameRepo.findByWhiteIdAndStatus(userId, "PLAYING");
                if (blackPlayerGames != null && !blackPlayerGames.isEmpty()) {
                    Games blackGame = blackPlayerGames.get(0);

                    String offlineHashKey = "black:" + blackGame.getGameId() + ":" + blackGame.getGameType();

                    redis.opsForZSet().addIfAbsent(OfflineKey, offlineHashKey, System.currentTimeMillis());
                    res.clear();
                    res.put("status", "disconnect");
                    res.put("status", "disconnect");
                    res.put("username", user.getUsername());
                    res.put("player", "black");
                    message.convertAndSend("/topic/game/" + blackGame.getGameType() + "/" + blackGame.getGameId() + "/status",
                            res);
                    message.convertAndSend("/topic/game/" + blackGame.getGameType() + "/" + blackGame.getGameId() + "/status",
                            res);
                } else if (whitePlayerGames != null && !whitePlayerGames.isEmpty()) {
                    Games whiteGame = whitePlayerGames.get(0);
                    String offlineHashKey = "white:" + whiteGame.getGameId() + ":" + whiteGame.getGameType();
                    redis.opsForZSet().addIfAbsent(OfflineKey, offlineHashKey, System.currentTimeMillis());
                    res.clear();
                    res.put("status", "disconnect");
                    res.put("status", "disconnect");
                    res.put("username", user.getUsername());
                    res.put("player", "white");
                    message.convertAndSend("/topic/game/" + whiteGame.getGameType() + "/" + whiteGame.getGameId() + "/status",
                            res);
                    message.convertAndSend("/topic/game/" + whiteGame.getGameType() + "/" + whiteGame.getGameId() + "/status",
                            res);
                }
            }
        }
    }

}