package com.ft_chess.ft_trans.services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import lombok.AllArgsConstructor;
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
@AllArgsConstructor
public class MatchmakingService {

    private final EloRepo eloRepo;
    private final GameService gameService;
    private final UserRepo userRepo;
    private final StringRedisTemplate redisClient;

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void findMatchRapid() {

        Set<TypedTuple<String>> queue = redisClient.opsForZSet().rangeWithScores("Matchmaking:rapid", 0, -1);
        if (queue == null || queue.isEmpty())
            return;

        Set<String> match = new HashSet<>();
        List<TypedTuple<String>> queueList = new ArrayList<>(queue);
        Map<Object, Object> whaitingList = redisClient.opsForHash().entries("Matchmaking:rapid:Time");

        for (int i = 0; i < queueList.size(); i++) {

            TypedTuple<String> player = queueList.get(i);
            String key = player.getValue();
            String playerId;

            if (key.contains(":")) { // 1:60000:1
                String[] split = key.split(":");
                Long baseTimeMills = Long.parseLong(split[1]);
                Long additionTimeMills = Long.parseLong(split[2]);
                playerId = split[0];
                // String username =
                // userRepo.findFirstByUserId(Long.parseLong(playerId)).getUsername();

                double playerElo = player.getScore();

                // if (redisClient.opsForZSet().score("Online:Players", username) == null)
                // continue; // I should here to remove the player for the matchmacking queue
                // !!!!!!!!!!!!!!1

                if (match.contains(playerId))
                    continue;

                // double closerElo = Double.MAX_VALUE;
                String bestEnemy = null;
                Instant timeNow = Instant.now();

                Set<TypedTuple<String>> opponentQueue = redisClient.opsForZSet().rangeByScoreWithScores(
                        "Matchmaking:rapid",
                        playerElo - 200, playerElo + 200);
                if (opponentQueue == null || opponentQueue.isEmpty())
                    continue;

                opponentQueue.removeIf(opp -> {
                    String uid = opp.getValue().split(":")[0];
                    String uname = userRepo.findFirstByUserId(Long.parseLong(uid)).getUsername();
                    return redisClient.opsForZSet().score("Online:Players", uname) == null;
                });

                opponentQueue.removeIf(opp -> !opp.getValue().contains(":"));
                if (opponentQueue == null || opponentQueue.isEmpty())
                    continue;

                opponentQueue.removeIf(opp -> opp.getValue().equals(key));

                if (opponentQueue.isEmpty())
                    continue;

                List<TypedTuple<String>> opponentList = new ArrayList<>(opponentQueue);

                double opponentElo = 0;
                String opponentKey = null;
                if (opponentQueue.size() >= 1) {

                    Long diffTime = (long) 0;
                    for (int k = 0; k < opponentList.size(); k++) {
                        Instant timeWhite = Instant.parse(whaitingList.get(opponentList.get(k).getValue()).toString());
                        Duration duration = Duration.between(timeWhite, timeNow);
                        Long waiteScound = duration.toSeconds();

                        if (waiteScound >= 10 && waiteScound > diffTime) {
                            diffTime = waiteScound;
                            if (!opponentList.get(k).getValue().contains(":"))
                                continue;

                            opponentKey = opponentList.get(k).getValue();

                            String[] splitkey = opponentKey.split(":");

                            if (baseTimeMills != Long.parseLong(splitkey[1])
                                    || additionTimeMills != Long.parseLong(splitkey[2]))
                                continue;

                            bestEnemy = splitkey[0];
                            opponentElo = opponentList.get(k).getScore();
                        }
                    }
                    // if (bestEnemy == null && opponentList.size() > 1) {

                    // String liftOpponet = opponentList.get((opponentList.size() / 2) -
                    // 1).getValue().split(":")[0];
                    // double liftElo = opponentList.get((opponentList.size() / 2) - 1).getScore();
                    // String rightOpponet = opponentList.get(opponentList.size() /
                    // 2).getValue().split(":")[0];
                    // double rightElo = opponentList.get(opponentList.size() / 2).getScore();
                    // double liftDiff = Math.abs(liftElo - playerElo);
                    // double rightDiff = Math.abs(rightElo - playerElo);
                    // if (liftDiff > rightDiff) {
                    // if (rightDiff <= 50) {
                    // bestEnemy = rightOpponet;
                    // opponentElo = rightElo;

                    // }
                    // } else {
                    // if (liftDiff <= 50) {
                    // bestEnemy = liftOpponet;
                    // opponentElo = liftElo;

                    // }
                    // }
                    // } else if (bestEnemy == null && opponentList.size() == 1) {
                    // String possibleOpponet = opponentList.get(0).getValue().split(":")[0];
                    // double oppoElo = opponentList.get(0).getScore();

                    // if (Math.abs(oppoElo - playerElo) <= 50) {
                    // bestEnemy = possibleOpponet;
                    // opponentElo = oppoElo;
                    // }
                    // }
                    if (bestEnemy == null && opponentList.size() > 1) {

                        TypedTuple<String> left = opponentList.get((opponentList.size() / 2) - 1);
                        TypedTuple<String> right = opponentList.get(opponentList.size() / 2);

                        double liftElo = left.getScore();
                        double rightElo = right.getScore();
                        double liftDiff = Math.abs(liftElo - playerElo);
                        double rightDiff = Math.abs(rightElo - playerElo);

                        TypedTuple<String> chosen = (liftDiff > rightDiff) ? right : left;
                        double chosenDiff = (liftDiff > rightDiff) ? rightDiff : liftDiff;

                        if (chosenDiff <= 50) {
                            String full = chosen.getValue(); // "id:base:add"
                            String[] sp = full.split(":");

                            // same time-control gate as the wait>=10 branch
                            if (sp.length == 3
                                    && baseTimeMills == Long.parseLong(sp[1])
                                    && additionTimeMills == Long.parseLong(sp[2])) {
                                bestEnemy = sp[0];
                                opponentKey = full; // ← the fix
                                opponentElo = chosen.getScore();
                            }
                        }
                    } else if (bestEnemy == null && opponentList.size() == 1) {
                        TypedTuple<String> only = opponentList.get(0);
                        double oppoElo = only.getScore();

                        if (Math.abs(oppoElo - playerElo) <= 50) {
                            String full = only.getValue();
                            String[] sp = full.split(":");

                            if (sp.length == 3
                                    && baseTimeMills == Long.parseLong(sp[1])
                                    && additionTimeMills == Long.parseLong(sp[2])) {
                                bestEnemy = sp[0];
                                opponentKey = full; // ← the fix
                                opponentElo = oppoElo;
                            }
                        }
                    }
                }

                if (bestEnemy != null && opponentKey != null) {
                    match.add(playerId);
                    match.add(bestEnemy);

                    redisClient.opsForZSet().remove("Matchmaking:rapid", key, opponentKey);
                    redisClient.opsForHash().delete("Matchmaking:rapid:Time", key, opponentKey);
                    redisClient.opsForHash().delete("Matchmaking", playerId, bestEnemy);

                    gameService.createNewGame(Long.parseLong(playerId), Long.parseLong(bestEnemy), playerElo,
                            opponentElo,
                            "rapid", baseTimeMills + ":" + additionTimeMills);
                }
            }

        }
        // else {
        // playerId = key;

        // String username =
        // userRepo.findFirstByUserId(Long.parseLong(playerId)).getUsername();
        // double playerElo = player.getScore();

        // if (redisClient.opsForZSet().score("Online:Players", username) == null)
        // continue;

        // if (match.contains(playerId))
        // continue;

        // // double closerElo = Double.MAX_VALUE;
        // String bestEnemy = null;
        // Instant timeNow = Instant.now();

        // Set<TypedTuple<String>> opponentQueue =
        // redisClient.opsForZSet().rangeByScoreWithScores(
        // "Matchmaking:rapid",
        // playerElo - 200, playerElo + 200);
        // if (opponentQueue == null || opponentQueue.isEmpty())
        // continue;
        // opponentQueue.removeIf(opp -> opp.getValue().contains(":"));
        // if (opponentQueue == null || opponentQueue.isEmpty())
        // continue;
        // opponentQueue.removeIf(opp -> opp.getValue().equals(playerId));

        // if (opponentQueue.isEmpty())
        // continue;
        // List<TypedTuple<String>> opponentList = new ArrayList<>(opponentQueue);

        // double opponentElo = 0;
        // if (opponentQueue.size() >= 1) {
        // Map<Object, Object> whaitingList =
        // redisClient.opsForHash().entries("Matchmaking:rapid:Time");
        // Long diffTime = (long) 0;
        // for (int k = 0; k < opponentList.size(); k++) {
        // Instant timeWhite =
        // Instant.parse(whaitingList.get(opponentList.get(k).getValue()).toString());
        // Duration duration = Duration.between(timeWhite, timeNow);
        // Long waiteScound = duration.toSeconds();
        // if (waiteScound >= 10 && waiteScound > diffTime) {
        // diffTime = waiteScound;
        // bestEnemy = opponentList.get(k).getValue();
        // opponentElo = opponentList.get(k).getScore();
        // }
        // }
        // if (bestEnemy == null && opponentList.size() > 1) {
        // String liftOpponet = opponentList.get((opponentList.size() / 2) -
        // 1).getValue();
        // double liftElo = opponentList.get((opponentList.size() / 2) - 1).getScore();
        // String rightOpponet = opponentList.get(opponentList.size() / 2).getValue();
        // double rightElo = opponentList.get(opponentList.size() / 2).getScore();
        // double liftDiff = Math.abs(liftElo - playerElo);
        // double rightDiff = Math.abs(rightElo - playerElo);
        // if (liftDiff > rightDiff) {
        // if (rightDiff <= 50) {
        // bestEnemy = rightOpponet;
        // opponentElo = rightElo;
        // }
        // } else {
        // if (liftDiff <= 50) {
        // bestEnemy = liftOpponet;
        // opponentElo = liftElo;
        // }
        // }
        // } else if (bestEnemy == null && opponentList.size() == 1) {
        // String possibleOpponet = opponentList.get(0).getValue();
        // double oppoElo = opponentList.get(0).getScore();

        // if (Math.abs(oppoElo - playerElo) <= 50) {
        // bestEnemy = possibleOpponet;
        // opponentElo = oppoElo;
        // }
        // }
        // }

        // if (bestEnemy != null) {
        // match.add(playerId);
        // match.add(bestEnemy);

        // redisClient.opsForZSet().remove("Matchmaking:rapid", playerId, bestEnemy);
        // redisClient.opsForHash().delete("Matchmaking:rapid:Time", playerId,
        // bestEnemy);
        // redisClient.opsForHash().delete("Matchmaking", playerId, bestEnemy);

        // gameService.createNewGame(Long.parseLong(playerId),
        // Long.parseLong(bestEnemy), playerElo,
        // opponentElo,
        // "rapid", null);
        // }
        // }

        // }
    }

    @Scheduled(fixedDelay = 1000)
    @Transactional
    public void findMatchBullet() {

        Set<TypedTuple<String>> queue = redisClient.opsForZSet().rangeWithScores("Matchmaking:bullet", 0, -1);
        if (queue == null || queue.isEmpty())
            return;

        Set<String> match = new HashSet<>();
        List<TypedTuple<String>> queueList = new ArrayList<>(queue);
        Map<Object, Object> whaitingList = redisClient.opsForHash().entries("Matchmaking:bullet:Time");

        for (int i = 0; i < queueList.size(); i++) {
            TypedTuple<String> player = queueList.get(i);
            String key = player.getValue();
            String playerId;

            if (key.contains(":")) {
                String[] split = key.split(":");
                Long baseTimeMills = Long.parseLong(split[1]);
                Long additionTimeMills = Long.parseLong(split[2]);
                playerId = split[0];
                String username = userRepo.findFirstByUserId(Long.parseLong(playerId)).getUsername();

                double playerElo = player.getScore();
                if (redisClient.opsForZSet().score("Online:Players", username) == null)
                    continue; // I should here to remove the player for the matchmacking queue !!!!!!!!!!!!!!1
                if (match.contains(playerId))
                    continue;
                String bestEnemy = null;
                Instant timeNow = Instant.now();
                Set<TypedTuple<String>> opponentQueue = redisClient.opsForZSet()
                        .rangeByScoreWithScores("Matchmaking:bullet", playerElo - 200, playerElo + 200);

                if (opponentQueue == null || opponentQueue.isEmpty())
                    continue;

                opponentQueue.removeIf(opp -> !opp.getValue().contains(":"));
                if (opponentQueue == null || opponentQueue.isEmpty())
                    continue;

                opponentQueue.removeIf(opp -> opp.getValue().equals(key));

                if (opponentQueue.isEmpty())
                    continue;

                List<TypedTuple<String>> opponentList = new ArrayList<>(opponentQueue);

                double opponentElo = 0;
                String opponentKey = null;
                if (opponentQueue.size() >= 1) {
                    Long diffTime = (long) 0;
                    for (int k = 0; k < opponentList.size(); k++) {
                        System.out.println("::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::5");
                        Instant timeWhite = Instant.parse(whaitingList.get(opponentList.get(k).getValue()).toString());
                        Duration duration = Duration.between(timeWhite, timeNow);
                        Long waiteScound = duration.toSeconds();

                        if (waiteScound >= 10 && waiteScound > diffTime) {
                            diffTime = waiteScound;
                            if (!opponentList.get(k).getValue().contains(":"))
                                continue;

                            opponentKey = opponentList.get(k).getValue();

                            String[] splitkey = opponentKey.split(":");

                            if (baseTimeMills != Long.parseLong(splitkey[1])
                                    || additionTimeMills != Long.parseLong(splitkey[2]))
                                continue;

                            bestEnemy = splitkey[0];
                            opponentElo = opponentList.get(k).getScore();
                        }
                    }

                    // if (bestEnemy == null && opponentList.size() > 1) {

                    // String liftOpponet = opponentList.get((opponentList.size() / 2) -
                    // 1).getValue().split(":")[0];
                    // double liftElo = opponentList.get((opponentList.size() / 2) - 1).getScore();
                    // String rightOpponet = opponentList.get(opponentList.size() /
                    // 2).getValue().split(":")[0];
                    // double rightElo = opponentList.get(opponentList.size() / 2).getScore();
                    // double liftDiff = Math.abs(liftElo - playerElo);
                    // double rightDiff = Math.abs(rightElo - playerElo);
                    // if (liftDiff > rightDiff) {
                    // if (rightDiff <= 50) {
                    // bestEnemy = rightOpponet;
                    // opponentElo = rightElo;

                    // }
                    // } else {
                    // if (liftDiff <= 50) {
                    // bestEnemy = liftOpponet;
                    // opponentElo = liftElo;

                    // }
                    // }
                    // } else if (bestEnemy == null && opponentList.size() == 1) {
                    // String possibleOpponet = opponentList.get(0).getValue().split(":")[0];
                    // double oppoElo = opponentList.get(0).getScore();

                    // if (Math.abs(oppoElo - playerElo) <= 50) {
                    // bestEnemy = possibleOpponet;
                    // opponentElo = oppoElo;
                    // }
                    // }
                    if (bestEnemy == null && opponentList.size() > 1) {

                        TypedTuple<String> left = opponentList.get((opponentList.size() / 2) - 1);
                        TypedTuple<String> right = opponentList.get(opponentList.size() / 2);

                        double liftElo = left.getScore();
                        double rightElo = right.getScore();
                        double liftDiff = Math.abs(liftElo - playerElo);
                        double rightDiff = Math.abs(rightElo - playerElo);

                        TypedTuple<String> chosen = (liftDiff > rightDiff) ? right : left;
                        double chosenDiff = (liftDiff > rightDiff) ? rightDiff : liftDiff;

                        if (chosenDiff <= 50) {
                            String full = chosen.getValue(); // "id:base:add"
                            String[] sp = full.split(":");

                            // same time-control gate as the wait>=10 branch
                            if (sp.length == 3
                                    && baseTimeMills == Long.parseLong(sp[1])
                                    && additionTimeMills == Long.parseLong(sp[2])) {
                                bestEnemy = sp[0];
                                opponentKey = full;
                                opponentElo = chosen.getScore();
                            }
                        }
                    } else if (bestEnemy == null && opponentList.size() == 1) {
                        TypedTuple<String> only = opponentList.get(0);
                        double oppoElo = only.getScore();

                        if (Math.abs(oppoElo - playerElo) <= 50) {
                            String full = only.getValue();
                            String[] sp = full.split(":");

                            if (sp.length == 3
                                    && baseTimeMills == Long.parseLong(sp[1])
                                    && additionTimeMills == Long.parseLong(sp[2])) {
                                bestEnemy = sp[0];
                                opponentKey = full;
                                opponentElo = oppoElo;
                            }
                        }
                    }
                }

                if (bestEnemy != null && opponentKey != null) {
                    match.add(playerId);
                    match.add(bestEnemy);

                    redisClient.opsForZSet().remove("Matchmaking:bullet", key, opponentKey);
                    redisClient.opsForHash().delete("Matchmaking:bullet:Time", key, opponentKey);
                    redisClient.opsForHash().delete("Matchmaking", playerId, bestEnemy);

                    gameService.createNewGame(Long.parseLong(playerId), Long.parseLong(bestEnemy), playerElo,
                            opponentElo,
                            "bullet", baseTimeMills + ":" + additionTimeMills);
                }

            } else {

                // playerId = key;
                // double playerElo = player.getScore();

                // if (match.contains(playerId))
                // continue;

                // // double closerElo = Double.MAX_VALUE;
                // String bestEnemy = null;
                // Instant timeNow = Instant.now();

                // Set<TypedTuple<String>> opponentQueue = redisClient.opsForZSet()
                // .rangeByScoreWithScores("Matchmaking:bullet", playerElo - 200, playerElo +
                // 200);
                // if (opponentQueue == null || opponentQueue.isEmpty())
                // continue;
                // opponentQueue.removeIf(opp -> opp.getValue().equals(playerId));

                // if (opponentQueue.isEmpty())
                // continue;
                // List<TypedTuple<String>> opponentList = new ArrayList<>(opponentQueue);

                // double opponentElo = 0;
                // if (opponentQueue.size() >= 1) {
                // Map<Object, Object> whaitingList =
                // redisClient.opsForHash().entries("Matchmaking:bullet:Time");
                // Long diffTime = (long) 0;
                // for (int k = 0; k < opponentList.size(); k++) {
                // Instant timeWhite =
                // Instant.parse(whaitingList.get(opponentList.get(k).getValue()).toString());
                // Duration duration = Duration.between(timeWhite, timeNow);
                // Long waiteScound = duration.toSeconds();
                // if (waiteScound >= 10 && waiteScound > diffTime) {
                // diffTime = waiteScound;
                // bestEnemy = opponentList.get(k).getValue();
                // opponentElo = opponentList.get(k).getScore();
                // }
                // }
                // if (bestEnemy == null && opponentList.size() > 1) {
                // String liftOpponet = opponentList.get((opponentList.size() / 2) -
                // 1).getValue();
                // double liftElo = opponentList.get((opponentList.size() / 2) - 1).getScore();
                // String rightOpponet = opponentList.get(opponentList.size() / 2).getValue();
                // double rightElo = opponentList.get(opponentList.size() / 2).getScore();
                // double liftDiff = Math.abs(liftElo - playerElo);
                // double rightDiff = Math.abs(rightElo - playerElo);
                // if (liftDiff > rightDiff) {
                // if (rightDiff <= 50) {
                // bestEnemy = rightOpponet;
                // opponentElo = rightElo;
                // }
                // } else {
                // if (liftDiff <= 50) {
                // bestEnemy = liftOpponet;
                // opponentElo = liftElo;
                // }
                // }
                // } else if (bestEnemy == null && opponentList.size() == 1) {
                // String possibleOpponet = opponentList.get(0).getValue();
                // double oppoElo = opponentList.get(0).getScore();

                // if (Math.abs(oppoElo - playerElo) <= 50) {
                // bestEnemy = possibleOpponet;
                // opponentElo = oppoElo;
                // }
                // }
                // }

                // if (bestEnemy != null) {
                // match.add(playerId);
                // match.add(bestEnemy);

                // redisClient.opsForZSet().remove("Matchmaking:bullet", playerId, bestEnemy);
                // redisClient.opsForHash().delete("Matchmaking:bullet:Time", playerId,
                // bestEnemy);

                // redisClient.opsForHash().delete("Matchmaking", playerId, bestEnemy);
                // gameService.createNewGame(Long.parseLong(playerId),
                // Long.parseLong(bestEnemy), playerElo,
                // opponentElo,
                // "bullet", null);
                // }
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
        Map<Object, Object> whaitingList = redisClient.opsForHash().entries("Matchmaking:blitz:Time");

        for (int i = 0; i < queueList.size(); i++) {
            TypedTuple<String> player = queueList.get(i);
            String key = player.getValue();
            String playerId;

            if (key.contains(":")) { // 1:60000:1
                System.out.println("::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::1");
                String[] split = key.split(":");
                Long baseTimeMills = Long.parseLong(split[1]);
                Long additionTimeMills = Long.parseLong(split[2]);
                playerId = split[0];
                String username = userRepo.findFirstByUserId(Long.parseLong(playerId)).getUsername();

                double playerElo = player.getScore();

                if (redisClient.opsForZSet().score("Online:Players", username) == null)
                    continue; // I should here to remove the player for the matchmacking queue !!!!!!!!!!!!!!1

                System.out.println("HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH");

                if (match.contains(playerId))
                    continue;

                System.out.println("::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::2");

                // double closerElo = Double.MAX_VALUE;
                String bestEnemy = null;
                Instant timeNow = Instant.now();

                Set<TypedTuple<String>> opponentQueue = redisClient.opsForZSet().rangeByScoreWithScores(
                        "Matchmaking:blitz",
                        playerElo - 200, playerElo + 200);
                if (opponentQueue == null || opponentQueue.isEmpty())
                    continue;

                opponentQueue.removeIf(opp -> !opp.getValue().contains(":"));
                if (opponentQueue == null || opponentQueue.isEmpty())
                    continue;

                opponentQueue.removeIf(opp -> opp.getValue().equals(key));

                if (opponentQueue.isEmpty())
                    continue;

                System.out.println("::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::3");
                List<TypedTuple<String>> opponentList = new ArrayList<>(opponentQueue);

                double opponentElo = 0;

                String opponentKey = null;
                if (opponentQueue.size() >= 1) {

                    Long diffTime = (long) 0;
                    for (int k = 0; k < opponentList.size(); k++) {
                        Instant timeWhite = Instant.parse(whaitingList.get(opponentList.get(k).getValue()).toString());
                        Duration duration = Duration.between(timeWhite, timeNow);
                        Long waiteScound = duration.toSeconds();

                        if (waiteScound >= 10 && waiteScound > diffTime) {
                            diffTime = waiteScound;
                            if (!opponentList.get(k).getValue().contains(":"))
                                continue;

                            opponentKey = opponentList.get(k).getValue();

                            String[] splitkey = opponentKey.split(":");

                            if (baseTimeMills != Long.parseLong(splitkey[1])
                                    || additionTimeMills != Long.parseLong(splitkey[2]))
                                continue;

                            bestEnemy = splitkey[0];
                            opponentElo = opponentList.get(k).getScore();
                        }
                    }
                    // if (bestEnemy == null && opponentList.size() > 1) {

                    // String liftOpponet = opponentList.get((opponentList.size() / 2) -
                    // 1).getValue().split(":")[0];
                    // double liftElo = opponentList.get((opponentList.size() / 2) - 1).getScore();
                    // String rightOpponet = opponentList.get(opponentList.size() /
                    // 2).getValue().split(":")[0];
                    // double rightElo = opponentList.get(opponentList.size() / 2).getScore();
                    // double liftDiff = Math.abs(liftElo - playerElo);
                    // double rightDiff = Math.abs(rightElo - playerElo);
                    // if (liftDiff > rightDiff) {
                    // if (rightDiff <= 50) {
                    // bestEnemy = rightOpponet;
                    // opponentElo = rightElo;

                    // }
                    // } else {
                    // if (liftDiff <= 50) {
                    // bestEnemy = liftOpponet;
                    // opponentElo = liftElo;

                    // }
                    // }
                    // } else if (bestEnemy == null && opponentList.size() == 1) {
                    // String possibleOpponet = opponentList.get(0).getValue().split(":")[0];
                    // double oppoElo = opponentList.get(0).getScore();

                    // if (Math.abs(oppoElo - playerElo) <= 50) {
                    // bestEnemy = possibleOpponet;
                    // opponentElo = oppoElo;
                    // }
                    // }
                    if (bestEnemy == null && opponentList.size() > 1) {

                        TypedTuple<String> left = opponentList.get((opponentList.size() / 2) - 1);
                        TypedTuple<String> right = opponentList.get(opponentList.size() / 2);

                        double liftElo = left.getScore();
                        double rightElo = right.getScore();
                        double liftDiff = Math.abs(liftElo - playerElo);
                        double rightDiff = Math.abs(rightElo - playerElo);

                        TypedTuple<String> chosen = (liftDiff > rightDiff) ? right : left;
                        double chosenDiff = (liftDiff > rightDiff) ? rightDiff : liftDiff;

                        if (chosenDiff <= 50) {
                            String full = chosen.getValue(); // "id:base:add"
                            String[] sp = full.split(":");

                            // same time-control gate as the wait>=10 branch
                            if (sp.length == 3
                                    && baseTimeMills == Long.parseLong(sp[1])
                                    && additionTimeMills == Long.parseLong(sp[2])) {
                                bestEnemy = sp[0];
                                opponentKey = full; // ← the fix
                                opponentElo = chosen.getScore();
                            }
                        }
                    } else if (bestEnemy == null && opponentList.size() == 1) {
                        TypedTuple<String> only = opponentList.get(0);
                        double oppoElo = only.getScore();

                        if (Math.abs(oppoElo - playerElo) <= 50) {
                            String full = only.getValue();
                            String[] sp = full.split(":");

                            if (sp.length == 3
                                    && baseTimeMills == Long.parseLong(sp[1])
                                    && additionTimeMills == Long.parseLong(sp[2])) {
                                bestEnemy = sp[0];
                                opponentKey = full; // ← the fix
                                opponentElo = oppoElo;
                            }
                        }
                    }
                }

                if (bestEnemy != null && opponentKey != null) {
                    match.add(playerId);
                    match.add(bestEnemy);

                    redisClient.opsForZSet().remove("Matchmaking:blitz", key, opponentKey);
                    redisClient.opsForHash().delete("Matchmaking:blitz:Time", key, opponentKey);
                    redisClient.opsForHash().delete("Matchmaking", playerId, bestEnemy);

                    gameService.createNewGame(Long.parseLong(playerId), Long.parseLong(bestEnemy), playerElo,
                            opponentElo,
                            "blitz", baseTimeMills + ":" + additionTimeMills);
                }

            } else {
                // playerId = key;

                // double playerElo = player.getScore();

                // if (match.contains(playerId))
                // continue;

                // // double closerElo = Double.MAX_VALUE;
                // String bestEnemy = null;
                // Instant timeNow = Instant.now();

                // Set<TypedTuple<String>> opponentQueue =
                // redisClient.opsForZSet().rangeByScoreWithScores(
                // "Matchmaking:blitz",
                // playerElo - 200, playerElo + 200);
                // if (opponentQueue == null || opponentQueue.isEmpty())
                // continue;
                // opponentQueue.removeIf(opp -> opp.getValue().equals(playerId));

                // if (opponentQueue.isEmpty())
                // continue;
                // List<TypedTuple<String>> opponentList = new ArrayList<>(opponentQueue);

                // double opponentElo = 0;
                // if (opponentQueue.size() >= 1) {
                // Map<Object, Object> whaitingList =
                // redisClient.opsForHash().entries("Matchmaking:blitz:Time");
                // Long diffTime = (long) 0;
                // for (int k = 0; k < opponentList.size(); k++) {
                // Instant timeWhite =
                // Instant.parse(whaitingList.get(opponentList.get(k).getValue()).toString());
                // Duration duration = Duration.between(timeWhite, timeNow);
                // Long waiteScound = duration.toSeconds();
                // if (waiteScound >= 10 && waiteScound > diffTime) {
                // diffTime = waiteScound;
                // bestEnemy = opponentList.get(k).getValue();
                // opponentElo = opponentList.get(k).getScore();
                // }
                // }
                // if (bestEnemy == null && opponentList.size() > 1) {
                // String liftOpponet = opponentList.get((opponentList.size() / 2) -
                // 1).getValue();
                // double liftElo = opponentList.get((opponentList.size() / 2) - 1).getScore();
                // String rightOpponet = opponentList.get(opponentList.size() / 2).getValue();
                // double rightElo = opponentList.get(opponentList.size() / 2).getScore();
                // double liftDiff = Math.abs(liftElo - playerElo);
                // double rightDiff = Math.abs(rightElo - playerElo);
                // if (liftDiff > rightDiff) {
                // if (rightDiff <= 50) {
                // bestEnemy = rightOpponet;
                // opponentElo = rightElo;
                // }
                // } else {
                // if (liftDiff <= 50) {
                // bestEnemy = liftOpponet;
                // opponentElo = liftElo;
                // }
                // }
                // } else if (bestEnemy == null && opponentList.size() == 1) {
                // String possibleOpponet = opponentList.get(0).getValue();
                // double oppoElo = opponentList.get(0).getScore();

                // if (Math.abs(oppoElo - playerElo) <= 50) {
                // bestEnemy = possibleOpponet;
                // opponentElo = oppoElo;
                // }
                // }
                // }

                // if (bestEnemy != null) {
                // match.add(playerId);
                // match.add(bestEnemy);

                // redisClient.opsForZSet().remove("Matchmaking:blitz", playerId, bestEnemy);
                // redisClient.opsForHash().delete("Matchmaking:blitz:Time", playerId,
                // bestEnemy);
                // redisClient.opsForHash().delete("Matchmaking", playerId, bestEnemy);
                // gameService.createNewGame(Long.parseLong(playerId),
                // Long.parseLong(bestEnemy), playerElo,
                // opponentElo,
                // "blitz", null);
                // }
            }
        }
    }
}
