package com.ft_chess.ft_trans.services;

import org.springframework.stereotype.Service;

import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations.TypedTuple;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;


@Service
public class MatchmakingService {

    @Autowired
    private GameRepo gameRepo;

    @Autowired
    private StringRedisTemplate   redisClient;

    @Autowired
    private SimpMessagingTemplate message;

    @Autowired
    private UserRepo userRepo;

    @Scheduled(fixedDelay = 1000)
    public void findMatch() {

        Set<TypedTuple<String>> queue = redisClient.opsForZSet().rangeWithScores("Matchmaking:rapid", 0, -1);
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

            double closerElo = Double.MAX_VALUE;
            String bestEnemy = null;

            for (int j = i + 1; j < queueList.size(); j++) {
                TypedTuple<String> enemyTuple = queueList.get(j);
                String enemyId = enemyTuple.getValue();
                double enemyElo = enemyTuple.getScore();
                if (match.contains(enemyId))
                    continue ;
                double diff = Math.abs(playerElo - enemyElo);
                if (diff < closerElo) {
                    closerElo = diff;
                    bestEnemy = enemyId;
                }
            }
            if (bestEnemy != null) {
                match.add(playerId);
                match.add(bestEnemy);
                redisClient.opsForZSet().remove("Matchmaking:rapid", playerId, bestEnemy);
                String userOne = userRepo.findById(Long.parseLong(playerId))
                    .map(Users::getUsername).orElse(null);
                String userTwo = userRepo.findById(Long.parseLong(bestEnemy))
                    .map(Users::getUsername).orElse(null);
                if (userOne == null || userTwo == null)
                    continue ;

                Games game = new Games();
                game.setWhiteId(Long.parseLong(playerId));
                game.setGameType("rapid");
                game.setStatus("PLAYING");
                game.setBlackId(Long.parseLong(bestEnemy));
                Games save = gameRepo.save(game);
                Map<String, String> response = new HashMap<>();
                response.put("status", "FOUND");
                response.put("message", "A PLAYER WAS FOUND");
                response.put("id", save.getUId().toString());
                message.convertAndSendToUser(userOne, "/queue/matchmaking", response);
                message.convertAndSendToUser(userTwo, "/queue/matchmaking", response);
            }
        }
    }
}
