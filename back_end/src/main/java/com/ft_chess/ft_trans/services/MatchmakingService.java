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

    private final GameService gameService;

    @Autowired
    private StringRedisTemplate redisClient;

    MatchmakingService(GameService gameService) {
        this.gameService = gameService;
    }

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void findMatchRapid() {

        Set<TypedTuple<String>> queue = redisClient.opsForZSet().rangeWithScores("Matchmaking:rapid", 0, -1);
        if (queue == null || queue.isEmpty())
            return;

        Set<String> match = new HashSet<>();
        List<TypedTuple<String>> queueList = new ArrayList<>(queue);

        for (int i = 0; i < queueList.size(); i++) {

            TypedTuple<String> player = queueList.get(i);
            String playerId = player.getValue();
            double playerElo = player.getScore();

            if (redisClient.opsForZSet().score("Online:Players", playerId) == null)
                continue;

            if (match.contains(playerId))
                continue;

            // double closerElo = Double.MAX_VALUE;
            String bestEnemy = null;
            Instant timeNow = Instant.now();

            Set<TypedTuple<String>> opponentQueue = redisClient.opsForZSet().rangeByScoreWithScores("Matchmaking:rapid",
                    playerElo - 200, playerElo + 200);
            if (opponentQueue == null || opponentQueue.isEmpty())
                continue;
            opponentQueue.removeIf(opp -> opp.getValue().equals(playerId));

            if (opponentQueue.isEmpty())
                continue;
            List<TypedTuple<String>> opponentList = new ArrayList<>(opponentQueue);

            double opponentElo = 0;
            if (opponentQueue.size() >= 1) {
                Map<Object, Object> whaitingList = redisClient.opsForHash().entries("Matchmaking:rapid:Time");
                Long diffTime = (long) 0;
                for (int k = 0; k < opponentList.size(); k++) {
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
                    } else {
                        if (liftDiff <= 50) {
                            bestEnemy = liftOpponet;
                            opponentElo = liftElo;
                        }
                    }
                } else if (bestEnemy == null && opponentList.size() == 1) {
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


                redisClient.opsForZSet().remove("Matchmaking:rapid", playerId, bestEnemy);
                redisClient.opsForHash().delete("Matchmaking:rapid:Time", playerId, bestEnemy);

                gameService.createNewGame(Long.parseLong(playerId), Long.parseLong(bestEnemy), playerElo, opponentElo,
                        "rapid");
            }
        }
    }

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void findMatchBullet() {

        Set<TypedTuple<String>> queue = redisClient.opsForZSet().rangeWithScores("Matchmaking:bullet", 0, -1);
        if (queue == null || queue.isEmpty())
            return;

        Set<String> match = new HashSet<>();
        List<TypedTuple<String>> queueList = new ArrayList<>(queue);

        for (int i = 0; i < queueList.size(); i++) {
            TypedTuple<String> player = queueList.get(i);
            String playerId = player.getValue();
            double playerElo = player.getScore();

            if (match.contains(playerId))
                continue;

            // double closerElo = Double.MAX_VALUE;
            String bestEnemy = null;
            Instant timeNow = Instant.now();

            Set<TypedTuple<String>> opponentQueue = redisClient.opsForZSet()
                    .rangeByScoreWithScores("Matchmaking:bullet", playerElo - 200, playerElo + 200);
            if (opponentQueue == null || opponentQueue.isEmpty())
                continue;
            opponentQueue.removeIf(opp -> opp.getValue().equals(playerId));

            if (opponentQueue.isEmpty())
                continue;
            List<TypedTuple<String>> opponentList = new ArrayList<>(opponentQueue);

            double opponentElo = 0;
            if (opponentQueue.size() >= 1) {
                Map<Object, Object> whaitingList = redisClient.opsForHash().entries("Matchmaking:bullet:Time");
                Long diffTime = (long) 0;
                for (int k = 0; k < opponentList.size(); k++) {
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
                    } else {
                        if (liftDiff <= 50) {
                            bestEnemy = liftOpponet;
                            opponentElo = liftElo;
                        }
                    }
                } else if (bestEnemy == null && opponentList.size() == 1) {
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

                redisClient.opsForZSet().remove("Matchmaking:bullet", playerId, bestEnemy);
                redisClient.opsForHash().delete("Matchmaking:bullet:Time", playerId, bestEnemy);
                gameService.createNewGame(Long.parseLong(playerId), Long.parseLong(bestEnemy), playerElo, opponentElo,
                        "bullet");
            }
        }
    }

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void findMatchBlitz() {

        Set<TypedTuple<String>> queue = redisClient.opsForZSet().rangeWithScores("Matchmaking:blitz", 0, -1);
        if (queue == null || queue.isEmpty())
            return;

        Set<String> match = new HashSet<>();
        List<TypedTuple<String>> queueList = new ArrayList<>(queue);

        for (int i = 0; i < queueList.size(); i++) {
            TypedTuple<String> player = queueList.get(i);
            String playerId = player.getValue();
            double playerElo = player.getScore();

            if (match.contains(playerId))
                continue;

            // double closerElo = Double.MAX_VALUE;
            String bestEnemy = null;
            Instant timeNow = Instant.now();

            Set<TypedTuple<String>> opponentQueue = redisClient.opsForZSet().rangeByScoreWithScores("Matchmaking:blitz",
                    playerElo - 200, playerElo + 200);
            if (opponentQueue == null || opponentQueue.isEmpty())
                continue;
            opponentQueue.removeIf(opp -> opp.getValue().equals(playerId));

            if (opponentQueue.isEmpty())
                continue;
            List<TypedTuple<String>> opponentList = new ArrayList<>(opponentQueue);

            double opponentElo = 0;
            if (opponentQueue.size() >= 1) {
                Map<Object, Object> whaitingList = redisClient.opsForHash().entries("Matchmaking:blitz:Time");
                Long diffTime = (long) 0;
                for (int k = 0; k < opponentList.size(); k++) {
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
                    } else {
                        if (liftDiff <= 50) {
                            bestEnemy = liftOpponet;
                            opponentElo = liftElo;
                        }
                    }
                } else if (bestEnemy == null && opponentList.size() == 1) {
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

                redisClient.opsForZSet().remove("Matchmaking:blitz", playerId, bestEnemy);
                redisClient.opsForHash().delete("Matchmaking:blitz:Time", playerId, bestEnemy);
                gameService.createNewGame(Long.parseLong(playerId), Long.parseLong(bestEnemy), playerElo, opponentElo,
                        "blitz");
            }
        }
    }
}
