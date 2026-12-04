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
    public void gameStatus() {
        List<Games> playing = gameRepo.findAllNotFinshGames();
        if (playing == null || playing.isEmpty())
            return;
        for (Games hint : playing) {
            try {
                processTimeout(hint.getGameId(), hint.getGameType());
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
    }

    @Transactional
    public void processTimeout(Long gameId, String gameType) {
        String GameKey   = "Games:" + gameType + ":" + gameId;
        String MoveKey   = "Moves:" + gameType + ":" + gameId;
        String HistoryKey = MoveKey + ":SAN";
        String lockKey   = "Lock:" + gameType + ":" + gameId;
        RLock lock = redissonClient.getLock(lockKey);
        boolean acquired = false;

        try {
            acquired = lock.tryLock(500, TimeUnit.MILLISECONDS);
            if (!acquired)
                return;

            Map<Object, Object> redisMoves = redis.opsForHash().entries(MoveKey);
            if (redisMoves == null || redisMoves.isEmpty())
                return;

            Games game = gameRepo.findByGameIdAndType(gameId, gameType).orElse(null);
            if (game == null || "FINISHED".equals(game.getStatus()))
                return;

            String turn = redisMoves.get("FEN").toString().split(" ")[1];
            long diff = System.currentTimeMillis() - Long.parseLong(redisMoves.get("time").toString());
            String winner = "b".equals(turn) ? "white" : "black";
            long remain = "b".equals(turn)
                    ? Long.parseLong(redisMoves.get("blackTime").toString()) - diff
                    : Long.parseLong(redisMoves.get("whiteTime").toString()) - diff;
            if (remain > 0) return;

            Object winnerId = redis.opsForHash().get(GameKey, winner);
            Moves lastMove  = moveRepo.findTopByGameIdOrderByMoveIdDesc(gameId);
            if (winnerId == null || lastMove == null) {
                return;
            }

            game.setStatus("FINISHED");
            long whiteTime = "white".equals(winner)
                    ? Long.parseLong(redisMoves.get("whiteTime").toString()) : 0L;
            long blackTime = "black".equals(winner)
                    ? Long.parseLong(redisMoves.get("blackTime").toString()) : 0L;
            game.setWhiteTime(whiteTime);
            game.setBlackTime(blackTime);
            if ("white".equals(winner)) {
                game.setResult("white win");
                game.setMessage("Time depleted. White wins.");
                lastMove.setBlackTime(0L);
            } else {
                game.setResult("black win");
                game.setMessage("Clock frozen. Black emerges victorious.");
                lastMove.setWhiteTime(0L);
            }
            gameRepo.save(game);
            moveRepo.save(lastMove);

            Map<String, String> response = new HashMap<>();
            response.put("status", "FINISHED");
            response.put("id", gameId.toString());
            response.put("winner", winnerId.toString());
            response.put("message", game.getMessage());
            response.put("wtime", Long.toString(whiteTime));
            response.put("btime", Long.toString(blackTime));
            message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", response);

            redis.unlink(GameKey);
            redis.unlink(MoveKey);
            redis.unlink(HistoryKey);
            redis.unlink(GameKey + ":moveCount");
        } catch (Exception e) {
            e.printStackTrace();
        } finally {
            if (acquired && lock.isHeldByCurrentThread()) lock.unlock();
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

}