package com.ft_chess.ft_trans.services;

import org.springframework.stereotype.Service;

import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Matchmaking;
import com.ft_chess.ft_trans.entities.Player;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.MatchmakingRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;
import java.time.LocalDateTime;
import java.util.Random;
import java.util.List;


@Service
public class MatchmakingService {
    
    @Autowired
    private MatchmakingRepo matchRepo;

    @Autowired
    private GameRepo gameRepo;

    @Autowired
    private EloRepo elo;

    @Transactional
    public Games search(Player player, String type) {

        int ratingElo = elo.findByKeyPlayerIdAndKeyRatingType(player.getPlayerId(), type).get().getRatingValue();
        Optional<Matchmaking> oppon = matchRepo.findOpponent(player.getPlayerId(),
            ratingElo, type);
        
            if (oppon.isEmpty()) {
                Matchmaking matchqueue = new Matchmaking();

                matchqueue.setElo(ratingElo);
                matchqueue.setGameType(type);
                matchqueue.setJoinAt(LocalDateTime.now());
                matchqueue.setPlayer(player);
                matchqueue.setStatus("WAITING");
                matchRepo.save(matchqueue);
                return null;
            }
            Matchmaking enemy = oppon.get();
            enemy.setStatus("MATCHED");

            Games game = new Games();

            Random rand = new Random();

            Long playerID = rand.nextBoolean() ? player.getPlayerId(): enemy.getPlayer().getPlayerId();

            if (playerID == player.getPlayerId()){
                game.setWhiteId(playerID);
                game.setBlackId(enemy.getPlayer().getPlayerId());
            }
            else {
                game.setWhiteId(playerID);
                game.setBlackId(player.getPlayerId());
            }

            game.setGameType(type);
            game.setStatus("PLAYING");

            Games save = gameRepo.save(game);
            matchRepo.delete(enemy);
            return save;
                
    }

    @Transactional
    public Games joinAndMatch(Player player, String type) {
        int ratingElo = elo.findByKeyPlayerIdAndKeyRatingType(player.getPlayerId(), type).get().getRatingValue();
        Optional<Matchmaking> me = matchRepo.findLockedByPlayer(player);

        Matchmaking newone;

        if (me.isPresent()) {
            newone = me.get();

            if (newone.getStatus().equals("WAITING"))
                return null;

        }
        else {
            newone = new Matchmaking();
            newone.setElo(ratingElo);
            newone.setGameType(type);
            newone.setJoinAt(LocalDateTime.now());
            newone.setPlayer(player);
            newone.setStatus("WAITING");
            newone = matchRepo.save(newone);
        }

        Optional<Matchmaking> list = matchRepo.findOpponent(player.getPlayerId(),
            ratingElo, type);

        if (list.isEmpty())
            return null;
        
        Matchmaking enemy = list.get();

        newone.setStatus("MATCHED");
        enemy.setStatus("MATCHED");

        matchRepo.save(newone);
        matchRepo.save(enemy);
        

        Games game = new Games();

        game.setBlackId(enemy.getPlayer().getPlayerId());
        game.setGameType(type);
        game.setStatus("PLAYING");
        game.setTimeStamp(LocalDateTime.now());
        game.setWhiteId(newone.getPlayer().getPlayerId());
        return gameRepo.save(game);

    }
}
