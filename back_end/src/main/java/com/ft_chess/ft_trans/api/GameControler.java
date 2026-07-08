package com.ft_chess.ft_trans.api;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.DTO.GameDto;
import com.ft_chess.ft_trans.DTO.startGame;
import com.ft_chess.ft_trans.config.JwtUtils;
import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Moves;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.MoveRepository;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.services.chessRules;

import java.util.List;
import java.util.Optional;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.CookieValue;



@RestController
@RequestMapping("/api/v1/game")
public class GameControler {
    private final GameRepo gameRepo;
    private final UserRepo userRepo;
    private final PlayerRepo playerRepo;
    private final EloRepo eloRepo;
    private final JwtUtils jwt;
    private final MoveRepository moveRepo;
    private final chessRules chessRul;
    


    public GameControler(GameRepo gameRepo, UserRepo userRepo, PlayerRepo playerRepo, JwtUtils jwt, EloRepo elo,
            MoveRepository move, chessRules chess) {
        this.gameRepo = gameRepo;
        this.userRepo = userRepo;
        this.playerRepo = playerRepo;
        this.jwt = jwt;
        this.eloRepo = elo;
        this.moveRepo = move;
        this.chessRul = chess;
    }

    @PostMapping("/start")
    public startGame postMethodName(@RequestBody GameDto entity, @CookieValue("accessToken") String cookie) {

        String user = null;

        if (jwt.validatToken(cookie)) {
            user = jwt.extractUsername(cookie);
        }
        // System.out.println(user);

        List<Games> games = gameRepo.findByGameId(Long.parseLong(entity.getId()));

        startGame game = new startGame();

        // System.out.println(games);

        if (games != null && !games.isEmpty() && user != null) {
            Games thegame = games.get(0);

            List<Moves> allMoves = moveRepo.findByGameId(thegame.getGameId());

            if (allMoves != null && !allMoves.isEmpty()) {
                System.out.println(allMoves.get(allMoves.size() - 1).getFen());

                game.setFen(allMoves.get(allMoves.size() - 1).getFen());
                game.setFrom(allMoves.get(allMoves.size() - 1).getMoveFrom());
                game.setTo(allMoves.get(allMoves.size() - 1).getMoveTo());
                game.setBtime(allMoves.get(allMoves.size() - 1).getBlackTime().toString());
                game.setWtime(allMoves.get(allMoves.size() - 1).getWhiteTime().toString());
            }
            else {
                game.setFen(chessRul.getFirstFen());
                game.setFrom("");
                game.setTo("");
                game.setBtime("60");
                game.setWtime("60");
            }

            game.setBlack_id(thegame.getBlackId().toString());
            game.setGame_type(thegame.getGameType());
            game.setId(thegame.getGameId().toString());
            game.setStatus(thegame.getStatus());
            game.setWhite_id(thegame.getWhiteId().toString());
            game.setTime(thegame.getTimeStamp().toString());

            Optional<Users> Wusers = userRepo.getUsersByUserId(thegame.getWhiteId());
            Optional<Users> Busers = userRepo.getUsersByUserId(thegame.getBlackId());
            if (Wusers != null) {
                Users player = Wusers.get();
                game.setWimage(player.getImage());
                game.setWusername(player.getUsername());
                Optional<Elo> Welos = eloRepo.findByKeyPlayerIdAndKeyRatingType(thegame.getWhiteId(), thegame.getGameType());
                if (Welos != null) {
                    Elo Welo = Welos.get();
                    game.setWelo(Integer.toString(Welo.getRatingValue()));
                }


                // System.out.println(player.getUsername());
                // System.out.println(user);

                if (player.getUsername().equals(user)) {
                    game.setYou("white");
                }
                else {
                    game.setYou("black");
                }
            }
            if (Busers != null) {
                Users player = Busers.get();
                game.setBimage(player.getImage());
                game.setBusername(player.getUsername());
                Optional<Elo> Belos = eloRepo.findByKeyPlayerIdAndKeyRatingType(thegame.getBlackId(), thegame.getGameType());
                if (Belos != null) {
                    Elo belo = Belos.get();
                    game.setBelo(Integer.toString(belo.getRatingValue()));
                }
            }

        }


        
        return game;
    }
    

}
