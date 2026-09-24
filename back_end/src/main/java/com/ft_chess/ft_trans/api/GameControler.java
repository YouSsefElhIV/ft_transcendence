package com.ft_chess.ft_trans.api;

import java.sql.Timestamp;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.temporal.Temporal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.cache.CacheProperties.Redis;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ft_chess.ft_trans.DTO.ChatDto;
import com.ft_chess.ft_trans.DTO.GameDto;
import com.ft_chess.ft_trans.DTO.GameSettingDTO;
import com.ft_chess.ft_trans.DTO.startGame;
import com.ft_chess.ft_trans.DTO.MovesHistory;
import com.ft_chess.ft_trans.config.JwtUtils;
import com.ft_chess.ft_trans.entities.Chat;
import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.GameSettings;
import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Moves;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.ChatRepo;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.GameSettingsRepo;
import com.ft_chess.ft_trans.repositories.MoveRepository;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.services.chessRules;
import com.github.bhlangonijr.chesslib.Side;
import com.github.bhlangonijr.chesslib.game.Game;

import lombok.AllArgsConstructor;
import lombok.val;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api/v1/game")
@AllArgsConstructor
public class GameControler {
    private final GameSettingsRepo gameSettingsRepo;
    private final GameRepo gameRepo;
    private final UserRepo userRepo;
    private final PlayerRepo playerRepo;
    private final EloRepo eloRepo;
    private final JwtUtils jwt;
    private final MoveRepository moveRepo;
    private final chessRules chessRul;
    private final StringRedisTemplate redis;
    private final SimpMessagingTemplate message;
    private final ObjectMapper mapper;
    private final GameSettingsRepo gameSettingRepo;
    private final ChatRepo chatRepo;

    // GameControler(GameSettingsRepo gameSettingsRepo) {
    // this.gameSettingsRepo = gameSettingsRepo;
    // }

    // public GameControler(GameRepo gameRepo, UserRepo userRepo, PlayerRepo
    // playerRepo, JwtUtils jwt, EloRepo elo,
    // MoveRepository move, chessRules chess, StringRedisTemplate redis) {
    // this.gameRepo = gameRepo;
    // this.userRepo = userRepo;
    // this.playerRepo = playerRepo;
    // this.jwt = jwt;
    // this.eloRepo = elo;
    // this.moveRepo = move;
    // this.chessRul = chess;
    // this.redis = redis;
    // }

    @PostMapping("/start")
    public Object postMethodName(@RequestBody GameDto entity, @CookieValue("accessToken") String cookie) {

        String user = null;
        Map<String, String> res = new HashMap<>();

        String GameKey = "Games:rapid:" + entity.getId();
        String MoveKey = "Moves:rapid:" + entity.getId();

        if (jwt.validatToken(cookie)) {
            // user = jwt.extractUsername(cookie);
            Long userId = jwt.extractUserId(cookie);
            Users x = userRepo.getUsersByUserId(userId)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found!"));
            user = x.getUsername();
        } else {
            res.put("status", "unauthorized!");
            return res;
        }

        if (!redis.opsForHash().hasKey(GameKey, "white")) {
            List<Games> games = gameRepo.findByGameId(Long.parseLong(entity.getId()));
            if (games == null || games.isEmpty()) {
                Map<String, String> response = new HashMap<>();
                response.put("status", "NOT EXIST");
                response.put("message", "No game found");
                // message.convertAndSendToUser(user, "/topic/game/" + entity.getId() +
                // "/status", response);
                // return res;
                return (ResponseEntity.status(HttpStatus.NOT_FOUND).body(response));

            } else {
                startGame game = new startGame();
                Games theGame = games.get(0);
                List<Moves> allMoves = moveRepo.findByGameId(theGame.getGameId());
                if (allMoves != null && !allMoves.isEmpty()) {
                    Moves lastMove = allMoves.get(allMoves.size() - 1);
                    game.setBelo(String.valueOf(eloRepo.findByKeyPlayerIdAndKeyRatingType(theGame.getBlackId(),
                            theGame.getGameType()).get().getRatingValue()));
                    game.setBimage(userRepo.findFirstByUserId(theGame.getBlackId()).getImage());
                    game.setBlackCapture(lastMove.getBlackCapture());
                    game.setBlack_id(String.valueOf(theGame.getBlackId()));
                    game.setBtime(lastMove.getBlackTime().toString());
                    game.setBusername(userRepo.findFirstByUserId(theGame.getBlackId()).getUsername());
                    game.setFen(lastMove.getFen());
                    game.setFrom(lastMove.getMoveFrom());
                    game.setGame_type(theGame.getGameType());
                    game.setId(theGame.getGameId().toString());
                    MovesHistory[] movesHistory = new MovesHistory[allMoves.size()];
                    for (int i = 0; i < allMoves.size(); i++) {
                        String san = allMoves.get(i).getSan();
                        String fen = allMoves.get(i).getFen();
                        String blackTime = allMoves.get(i).getBlackTime().toString();
                        String whiteTime = allMoves.get(i).getWhiteTime().toString();
                        String From = allMoves.get(i).getMoveFrom();
                        String To = allMoves.get(i).getMoveTo();
                        movesHistory[i] = new MovesHistory(san, fen, blackTime, whiteTime, From, To,
                                allMoves.get(i).getBlackCapture(),
                                allMoves.get(i).getWhiteCapture());
                    }
                    game.setMoves(movesHistory);
                    game.setStatus(theGame.getStatus());
                    game.setTo(lastMove.getMoveTo());
                    game.setUsername(user);
                    game.setWelo(String.valueOf(eloRepo.findByKeyPlayerIdAndKeyRatingType(theGame.getWhiteId(),
                            theGame.getGameType()).get().getRatingValue()));
                    game.setWhiteCapture(lastMove.getWhiteCapture());
                    game.setWhite_id(String.valueOf(theGame.getWhiteId()));
                    game.setWimage(userRepo.findFirstByUserId(theGame.getWhiteId()).getImage());
                    game.setWusername(userRepo.findFirstByUserId(theGame.getWhiteId()).getUsername());

                    if (theGame.getResult().split(" ").length == 2) {
                        if (theGame.getResult().split(" ")[0].equals("white")) {
                            game.setWinner(game.getWusername());
                        } else
                            game.setWinner(game.getBusername());

                    }
                    // game.setWinner(theGame.getResult());
                    game.setWtime(lastMove.getWhiteTime().toString());
                    if (user.equals(game.getBusername()))
                        game.setYou("black");
                    else
                        game.setYou("white");
                    return game;
                }
            }
        }
        Map<Object, Object> GameRedis = redis.opsForHash().entries(GameKey);
        Map<Object, Object> MoveRedis = redis.opsForHash().entries(MoveKey);
        List<String> MoveHistory = redis.opsForList().range(MoveKey + ":SAN", 0, -1);
        redis.opsForHash().get(GameKey, "white");
        startGame game = new startGame();

        if (redis.opsForHash().hasKey(MoveKey, "SAN") && !MoveHistory.isEmpty()) {

            try {

                MovesHistory[] movesHistory = new MovesHistory[MoveHistory.size()];

                for (int i = 0; i < MoveHistory.size(); i++) {
                    MovesHistory movesH = mapper.readValue(MoveHistory.get(i), MovesHistory.class);
                    // String[] ListValue = MoveHistory.get(i).split(":");

                    // if (ListValue.length == 6) {
                    // movesHistory[i] = new MovesHistory(
                    // ListValue[0], ListValue[1], ListValue[2], ListValue[3], ListValue[4],
                    // ListValue[5]
                    // );
                    // }
                    movesHistory[i] = movesH;

                }
                game.setMoves(movesHistory);
            } catch (Exception e) {
                System.err.println(e.getMessage());
            }

            game.setFen(MoveRedis.get("FEN").toString());
            game.setFrom(MoveRedis.get("from").toString());
            game.setTo(MoveRedis.get("to").toString());

            // game.setBtime(MoveRedis.get("blackTime").toString());
            // game.setWtime(MoveRedis.get("whiteTime").toString());
            // if (!thegame.getStatus().equals("FINISHED")) {
            if (redis.opsForHash().hasKey(GameKey, "gameTime")) {

                if (chessRul.getSideMove(MoveRedis.get("FEN").toString()) == Side.WHITE) {
                    Long wtime = Duration
                            .between(LocalDateTime.parse(MoveRedis.get("time").toString()), LocalDateTime.now())
                            .toMillis();
                    Long remind = Long.parseLong(MoveRedis.get("whiteTime").toString()) - wtime;
                    game.setWtime(remind.toString());
                    Long opponetTime = Long.parseLong(MoveRedis.get("blackTime").toString());
                    game.setBtime(opponetTime.toString());
                }

                else {
                    Long btime = Duration
                            .between(LocalDateTime.parse(MoveRedis.get("time").toString()), LocalDateTime.now())
                            .toMillis();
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
        } else {
            game.setFen(chessRul.getFirstFen());
            game.setFrom("");
            game.setTo("");
            Long time = Duration.between(LocalDateTime.parse((String) GameRedis.get("gameTime")), LocalDateTime.now())
                    .toMillis();
            Long remaind = 600000 - time;
            if (chessRul.getSideMove(chessRul.getFirstFen()) == Side.WHITE) {
                game.setWtime(remaind.toString());
                game.setBtime("600000");
            } else {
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

        game.setWimage((String) GameRedis.get("whiteImage"));
        game.setWusername((String) GameRedis.get("white"));
        String elo;
        String s = (String) GameRedis.get("whiteElo");
        elo = String.valueOf((long) Double.parseDouble(s));
        game.setWelo(elo);

        String player = (String) GameRedis.get("white");

        // Calculate Elo rating System

        double whiteEx = Double.parseDouble(GameRedis.get("whiteExSc").toString());
        double BlackEx = Double.parseDouble(GameRedis.get("blackExSc").toString());

        if (player.equals(user)) {
            game.setYou("white");
            // replace hard code K to number of games
            double win = 20 * (1 - whiteEx);
            double draw = 20 * (0.5 - whiteEx);
            double los = 20 * (0 - whiteEx);
            // Map<String, String> eloRes = new HashMap<>();
            // eloRes.put("status", "RATING");
            // eloRes.put("win", String.valueOf(win));
            // eloRes.put("draw", String.valueOf(draw));
            // eloRes.put("los", String.valueOf(los));

            String Message = String.format(
                    "Win %+d / Draw %+d / Lose %+d",
                    Math.round(win),
                    Math.round(draw),
                    Math.round(los));
            game.setMessage(Message);

        } else if (GameRedis.get("black").equals(user)) {
            game.setYou("black");
            double win = 20 * (1 - BlackEx);
            double draw = 20 * (0.5 - BlackEx);
            double los = 20 * (0 - BlackEx);
            String Message = String.format(
                    "Win %+d / Draw %+d / Lose %+d",
                    Math.round(win),
                    Math.round(draw),
                    Math.round(los));

            game.setMessage(Message);

        }
        game.setBimage((String) GameRedis.get("blackImage"));
        game.setBusername((String) GameRedis.get("black"));
        elo = String.valueOf((long) Double.parseDouble((String) GameRedis.get("blackElo")));
        game.setBelo(elo);

        // game.printGame();
        return game;
    }

    @PostMapping("/setting")
    @Transactional
    public Object gameSettings(@CookieValue("accessToken") String cookie) {

        Map<String, String> res = new HashMap<>();
        Users user;

        if (jwt.validatToken(cookie)) {
            // user = jwt.extractUsername(cookie);
            Long userId = jwt.extractUserId(cookie);
            user = userRepo.getUsersByUserId(userId)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found!"));
        } else {
            res.put("status", "unauthorized!");
            return res;
        }

        // GameSettings gameSetting =
        // gameSettingRepo.findById(user.getUserId()).orElseThrow(() -> new
        // UsernameNotFoundException("Game not found!"));
        // // if (gameSettingsOp.)

        GameSettings gameSettings = gameSettingRepo.findById(user.getUserId()).orElseGet(() -> {
            GameSettings setting = new GameSettings();
            setting.setAutoQueen(true);
            setting.setPlayerId(user.getUserId());
            setting.setPreMove(true);
            setting.setSoundEffect(true);

            return gameSettingsRepo.save(setting);
        });
        res.put("autoQueen", String.valueOf(gameSettings.isAutoQueen()));
        res.put("preMove", String.valueOf(gameSettings.isPreMove()));
        res.put("soundEffect", String.valueOf(gameSettings.isSoundEffect()));
        res.put("legalMoves", String.valueOf(gameSettings.isLegalMoves()));

        // System.out.println(res);

        return res;
    }

    @PostMapping("/save/setting")
    public Object saveSetting(@RequestBody GameSettingDTO entity, @CookieValue("accessToken") String cookie) {

        // TODO: process POST request
        Map<String, String> res = new HashMap<>();
        Users user;

        if (jwt.validatToken(cookie)) {
            Long userId = jwt.extractUserId(cookie);
            user = userRepo.getUsersByUserId(userId)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found!"));
        } else {
            res.put("status", "unauthorized!");
            return res;
        }

        // GameSettings setting = new GameSettings();
        GameSettings setting = gameSettingRepo.findById(user.getUserId()).get();

        setting.setAutoQueen(entity.isAutoQueen());
        setting.setPreMove(entity.isPreMove());
        setting.setSoundEffect(entity.isSoundEffect());
        setting.setLegalMoves(entity.isLegalMoves());

        gameSettingRepo.save(setting);

        return entity;
    }

    @GetMapping("/{gameId}/chat")
    public Object getMethodName(@PathVariable Long gameId, @CookieValue("accessToken") String cookie,
            @RequestParam(defaultValue = "0") Integer pageNumber) {


        if (!jwt.validatToken(cookie)) {
            return ResponseEntity.status(403).body("Unauthorized!");
        }
        Integer pageN = pageNumber >= 0 ? pageNumber: 0;
        PageRequest pagination = PageRequest.of(pageN, 10);

        // String GameKey = "Games:rapid:" + gameId;

        // if (redis.hasKey(GameKey)) {
        //     pagination = PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "id"));
        //     // Page<Chat> lastChat = chatRepo.findByRoomIdAndType(gameId, "game", lastPage);
        // }



        Page<Chat> gameChat = chatRepo.findByRoomIdAndType(gameId, "game", pagination);

        if (gameChat.isEmpty())
            return ResponseEntity.status(404).body("No chat in this Game");

        List<ChatDto> res = new ArrayList<>();

        for (Chat chat: gameChat) {
            ChatDto newChat = new ChatDto();
            String username = chat.getSenderId() == null ? "deleted": userRepo.findFirstByUserId(chat.getSenderId()).getUsername();
            newChat.setId(chat.getId());
            newChat.setMessage(chat.getMessage());
            newChat.setTime(chat.getTime() == null ? new Timestamp(0): chat.getTime());
            newChat.setUsername(username);
            newChat.setLast(false);

            res.add(newChat);
        }


        HashMap<String, Object> response = new HashMap<>();


        response.put("message", res);
        response.put("isLast", gameChat.isLast());



        return ResponseEntity.ok(response);
    }

}
