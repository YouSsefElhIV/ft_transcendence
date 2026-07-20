package com.ft_chess.ft_trans.api;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.temporal.Temporal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.cache.CacheProperties.Redis;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.DTO.GameDto;
import com.ft_chess.ft_trans.DTO.startGame;
import com.ft_chess.ft_trans.DTO.MovesHistory;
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
import com.github.bhlangonijr.chesslib.Side;

import lombok.val;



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
    private final StringRedisTemplate redis;
    


    public GameControler(GameRepo gameRepo, UserRepo userRepo, PlayerRepo playerRepo, JwtUtils jwt, EloRepo elo,
            MoveRepository move, chessRules chess, StringRedisTemplate redis) {
        this.gameRepo = gameRepo;
        this.userRepo = userRepo;
        this.playerRepo = playerRepo;
        this.jwt = jwt;
        this.eloRepo = elo;
        this.moveRepo = move;
        this.chessRul = chess;
        this.redis = redis;
    }

    @PostMapping("/start")
    public Object postMethodName(@RequestBody GameDto entity, @CookieValue("accessToken") String cookie) {

        String user = null;
        Map<String, String> res = new HashMap<>();

        String GameKey = "Games:rapid:" + entity.getId();
        String MoveKey = "Moves:rapid:" + entity.getId();

        if (jwt.validatToken(cookie)) {
            user = jwt.extractUsername(cookie);
        }
        else {
            res.put("status", "unauthorized!");
            return res;
        }

        Map<Object, Object> GameRedis = redis.opsForHash().entries(GameKey);
        Map<Object, Object> MoveRedis = redis.opsForHash().entries(MoveKey);
        List<String> MoveHistory = redis.opsForList().range(MoveKey + ":SAN", 0, -1);
        redis.opsForHash().get(GameKey, "white");
        startGame game = new startGame();

        if (redis.opsForHash().hasKey(MoveKey, "SAN") && !MoveHistory.isEmpty()) {
            System.out.println(MoveRedis.get("FEN"));

            MovesHistory[] movesHistory = new MovesHistory[MoveHistory.size()];

            for (int i = 0; i < MoveHistory.size(); i++) {
                String[] ListValue = MoveHistory.get(i).split(":");
                if (ListValue.length == 4) {
                    movesHistory[i] = new MovesHistory(
                        ListValue[0], ListValue[1], ListValue[2], ListValue[3]
                    );
                }
            }
            game.setMoves(movesHistory);
            game.setFen(MoveRedis.get("FEN").toString());
            game.setFrom(MoveRedis.get("from").toString());
            game.setTo(MoveRedis.get("to").toString());

            

            // game.setBtime(MoveRedis.get("blackTime").toString());
            // game.setWtime(MoveRedis.get("whiteTime").toString());
            // if (!thegame.getStatus().equals("FINISHED")) {
            if (redis.opsForHash().hasKey(GameKey, "gameTime")) {
                
                if (chessRul.getSideMove(MoveRedis.get("FEN").toString()) == Side.WHITE) {
                    Long wtime = Duration.between(LocalDateTime.parse(MoveRedis.get("time").toString()), LocalDateTime.now()).toMillis();
                    Long remind = Long.parseLong(MoveRedis.get("whiteTime").toString()) - wtime;
                    game.setWtime(remind.toString());
                    Long opponetTime = Long.parseLong(MoveRedis.get("blackTime").toString());
                    game.setBtime(opponetTime.toString());
                }
            
                else {
                    Long btime = Duration.between(LocalDateTime.parse(MoveRedis.get("time").toString()), LocalDateTime.now()).toMillis();
                    Long remind = Long.parseLong(MoveRedis.get("blackTime").toString()) - btime;
                    Long opponetTime = Long.parseLong(MoveRedis.get("whiteTime").toString());
                    game.setBtime(remind.toString());
                    game.setWtime(opponetTime.toString());
                }
            }
            String[] whiteCapture = MoveRedis.get("whiteCapture").toString().split(":");
            String[] blackCapture = MoveRedis.get("blackCapture").toString().split(":");

            game.setBlackCapture(blackCapture);
            game.setWhiteCapture(whiteCapture);
        }
        else {
            game.setFen(GameRedis.get("FEN").toString());
            game.setFrom("");
            game.setTo("");
            Long time = Duration.between(LocalDateTime.parse((String) GameRedis.get("gameTime")), LocalDateTime.now()).toMillis();
            Long remaind = 600000 - time;
            if (chessRul.getSideMove(chessRul.getFirstFen()) == Side.WHITE) {
                game.setWtime(remaind.toString());
                game.setBtime("600000");
            }
            else {
                game.setBtime(remaind.toString());
                game.setWtime("600000");
            }
        }

        game.setBlack_id((String) GameRedis.get("blackId"));
        game.setGame_type(GameKey.split(":")[1]);
        game.setId(entity.getId());
        game.setStatus("PLAYING");
        game.setWhite_id((String) GameRedis.get("whiteId"));
        game.setTime((String) GameRedis.get("gameTime"));

        game.setUsername(user);

        // if (thegame.getStatus().equals("FINISHED")) {
        //     game.setWinner(thegame.getResult().split(" ")[0]);

        //     System.out.println("the Winner is ====> " + thegame.getResult().split(" ")[0]);
        // }
        game.setWimage((String) GameRedis.get("whiteImage"));
        game.setWusername((String) GameRedis.get("white"));
        String elo;
        String s = (String) GameRedis.get("whiteElo");
        elo = String.valueOf((long) Double.parseDouble(s));
        game.setWelo(elo);


        String player = (String) GameRedis.get("white");

        if (player.equals(user)) {
            game.setYou("white");
        }
        else {
            game.setYou("black");
        }
        game.setBimage((String) GameRedis.get("blackImage"));
        game.setBusername((String) GameRedis.get("black"));
        elo = String.valueOf((long) Double.parseDouble((String) GameRedis.get("blackElo")));
        game.setBelo(elo);



        
        return game;
    }
    

}
