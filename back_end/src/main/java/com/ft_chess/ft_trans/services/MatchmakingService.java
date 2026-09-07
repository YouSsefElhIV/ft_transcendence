package com.ft_chess.ft_trans.services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import lombok.val;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations.TypedTuple;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;


@Service
@EnableScheduling
public class MatchmakingService {

    @Autowired
    private GameRepo gameRepo;

    @Autowired
    private StringRedisTemplate   redisClient;

    @Autowired
    private SimpMessagingTemplate message;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private EloRepo eloRepo;

    @Autowired
    private chessRules chess;

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void findMatch() {

        Set<TypedTuple<String>> queue = redisClient.opsForZSet().rangeWithScores("Matchmaking:rapid", 0, -1);
        // System.out.println(queue);
        if (queue == null || queue.isEmpty())
                return ;

        Set<String> match = new HashSet<>();
        List<TypedTuple<String>> queueList = new ArrayList<>(queue);
        

        for (int i = 0; i < queueList.size(); i++) {
            TypedTuple<String> player = queueList.get(i);
            String playerId = player.getValue();
            double playerElo = player.getScore();

            if (match.contains(playerId))
                continue ;

            // double closerElo = Double.MAX_VALUE;
            String bestEnemy = null;
            Instant timeNow = Instant.now();

            Set<TypedTuple<String>> opponentQueue = redisClient.opsForZSet().rangeByScoreWithScores("Matchmaking:rapid", playerElo - 200, playerElo + 200);
            if (opponentQueue == null || opponentQueue.isEmpty())
                continue ;
            opponentQueue.removeIf(opp -> opp.getValue().equals(playerId));

            if (opponentQueue.isEmpty())
                continue ;
            List<TypedTuple<String>> opponentList = new ArrayList<>(opponentQueue);

            double opponentElo = 0;
            // if (opponentQueue.size() == 1) {
            //     bestEnemy = opponentList.get(0).getValue();
            // }
            // else 
                if (opponentQueue.size() >= 1) {
                Map<Object, Object> whaitingList = redisClient.opsForHash().entries("Matchmaking:rapid:Time");
                Long diffTime = (long) 0;
                for (int k = 0; k < opponentList.size(); k++ ) {
                    Instant timeWhite = Instant.parse(whaitingList.get(opponentList.get(k).getValue()).toString());
                    Duration duration = Duration.between(timeWhite, timeNow);
                    Long waiteScound = duration.toSeconds();
                    if (waiteScound >= 10 && waiteScound > diffTime) {
                        diffTime = waiteScound;
                        bestEnemy = opponentList.get(k).getValue();
                        opponentElo = opponentList.get(k).getScore();
                    }
                }
                if (bestEnemy == null && opponentList.size() > 1) {
                    String liftOpponet = opponentList.get((opponentList.size() / 2) - 1).getValue();
                    double liftElo = opponentList.get((opponentList.size() / 2) - 1).getScore();
                    String rightOpponet = opponentList.get(opponentList.size() / 2).getValue();
                    double rightElo = opponentList.get(opponentList.size() / 2).getScore();
                    double liftDiff = Math.abs(liftElo - playerElo);
                    double rightDiff = Math.abs(rightElo - playerElo);
                    if (liftDiff > rightDiff) {
                        if (rightDiff <= 50) {
                            bestEnemy = rightOpponet;
                            opponentElo = rightElo;
                        }
                    }
                    else {
                        if (liftDiff <= 50) {
                            bestEnemy = liftOpponet;
                            opponentElo = liftElo;
                        }
                    }
                }
                else if (bestEnemy == null && opponentList.size() == 1) {
                    String possibleOpponet = opponentList.get(0).getValue();
                    double oppoElo = opponentList.get(0).getScore();

                    if (Math.abs(oppoElo - playerElo) <= 50) {
                        bestEnemy = possibleOpponet;
                        opponentElo = oppoElo;
                    }
                }
            }

            if (bestEnemy != null) {
                match.add(playerId);
                match.add(bestEnemy);

                // System.out.println(playerId + " : " + bestEnemy);
                System.out.printf(
                    "%s (%.0f) -> %s (%.0f) diff=%.0f%n",
                    playerId,
                    playerElo,
                    bestEnemy,
                    opponentElo,
                    Math.abs(playerElo - opponentElo)
                );

                redisClient.opsForZSet().remove("Matchmaking:rapid", playerId, bestEnemy);
                redisClient.opsForHash().delete("Matchmaking:rapid:Time", playerId, bestEnemy);
                String userOne = userRepo.findById(Long.parseLong(playerId))
                    .map(Users::getUsername).orElse(null);
                String userTwo = userRepo.findById(Long.parseLong(bestEnemy))
                    .map(Users::getUsername).orElse(null);
                if (userOne == null || userTwo == null)
                    continue ;
                if (opponentElo == 0) {
                    opponentElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(Long.parseLong(bestEnemy), "rapid")
                                    .get().getRatingValue();
                }

                Games game = new Games();
                Random random = new Random();
                double BlackElo;
                double WhiteElo;


                if (random.nextBoolean()) {
                    game.setWhiteId(Long.parseLong(playerId));
                    game.setBlackId(Long.parseLong(bestEnemy));
                    BlackElo = opponentElo;
                    WhiteElo = playerElo;
                }
                else {
                    game.setWhiteId(Long.parseLong(bestEnemy));
                    game.setBlackId(Long.parseLong(playerId));
                    WhiteElo = opponentElo;
                    BlackElo = playerElo;
                }

                // System.out.println(WhiteElo + " : " + BlackElo);
                

                game.setGameType("rapid");
                // game.setStatus("PLAYING");
                game.setStatus("WAITING");
                game.setTimeStamp(LocalDateTime.now());
                // game.setUId(null);
                Games save = gameRepo.save(game);

                double div = 1.0 + Math.pow(10, (BlackElo - WhiteElo)/ 400.0); // (1 + 10 ^ (R2 - R1) / 400)
                double ExSc = 1.0 / div;


                Map<String, String> values = new HashMap<>();

                values.put("white", userRepo.findFirstByUserId(save.getWhiteId()).getUsername());
                values.put("black", userRepo.findFirstByUserId(save.getBlackId()).getUsername());
                values.put("whiteId", save.getWhiteId().toString());
                values.put("blackId", save.getBlackId().toString());
                values.put("blackElo", String.valueOf(BlackElo));
                values.put("whiteElo", String.valueOf(WhiteElo));
                values.put("gameTime", save.getTimeStamp().toString());
                // values.put("move", null);
                values.put("blackTime", "600000");
                values.put("whiteTime", "600000");
                values.put("moveNumber", "0");
                values.put("FEN", chess.getFirstFen());
                values.put("turn", "white");
                values.put("blackCapture", "");
                values.put("whiteCapture", "");
                values.put("blackImage", userRepo.findFirstByUserId(save.getBlackId()).getImage());
                values.put("whiteImage", userRepo.findFirstByUserId(save.getWhiteId()).getImage());
                values.put("whiteExSc", String.valueOf(ExSc));
                values.put("blackExSc", String.valueOf(1 - ExSc));

                redisClient.opsForHash().putAll("Games:rapid:" + save.getGameId().toString(), values);


                Map<String, String> response = new HashMap<>();
                response.put("status", "FOUND");
                response.put("message", "A PLAYER WAS FOUND");
                response.put("id", save.getGameId().toString());
                message.convertAndSendToUser(userOne, "/queue/matchmaking", response);
                message.convertAndSendToUser(userTwo, "/queue/matchmaking", response);
            }
        }
    }
}
