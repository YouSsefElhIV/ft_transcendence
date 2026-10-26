package com.ft_chess.ft_trans.api;

import java.sql.Timestamp;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
import com.ft_chess.ft_trans.config.AuthenticationConfig.JwtUtils;
import com.ft_chess.ft_trans.DTO.MovesHistory;
import com.ft_chess.ft_trans.entities.Chat;
import com.ft_chess.ft_trans.entities.GameSettings;
import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Moves;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.ChatRepo;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.GameSettingsRepo;
import com.ft_chess.ft_trans.repositories.MoveRepository;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.services.chessRules;
import com.github.bhlangonijr.chesslib.Side;

import lombok.AllArgsConstructor;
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
    private final EloRepo eloRepo;
    private final JwtUtils jwt;
    private final MoveRepository moveRepo;
    private final chessRules chessRul;
    private final StringRedisTemplate redis;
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
        try {
            Long gameId = Long.parseLong(entity.getId());

            // Change GameDto to accept game type

            String GameKey = "Games:" + entity.getType() + ":" + gameId;
            String MoveKey = "Moves:" + entity.getType() + ":" + gameId;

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
                Optional<Games> games = gameRepo.findByGameId(gameId);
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
                    Games theGame = games.get();
                    // List<Moves> allMoves = moveRepo.findByGameId(gameId);

                    List<Moves> allMoves = moveRepo.findByGameIdOrderByMoveId(gameId);

                    // .orElseThrow(() -> new IllegalStateException("No moves are found in DB!!!"));

                    if (allMoves != null && !allMoves.isEmpty()) {
                        Moves lastMove = allMoves.get(allMoves.size() - 1);
                        game.setBelo(
                                String.valueOf((int) eloRepo.findByKeyPlayerIdAndKeyRatingType(theGame.getBlackId(),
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
                        game.setWelo(
                                String.valueOf((int) eloRepo.findByKeyPlayerIdAndKeyRatingType(theGame.getWhiteId(),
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
                        game.setWtime(lastMove.getWhiteTime().toString());

                        // double ExSc = 1.0 / div;
                        double ExSc = theGame.getWhiteEx();

                        int BlackGames = gameRepo.findByBlackIdAndStatus(Long.parseLong(game.getBlack_id()), "FINISHED")
                                .size();
                        int WhiteGames = gameRepo.findByWhiteIdAndStatus(Long.parseLong(game.getWhite_id()), "FINISHED")
                                .size();

                        int K = theGame.getKfact();
                        // int K = 20;

                        double Wwin = K * (1 - ExSc);
                        double Wdraw = K * (0.5 - ExSc);
                        double Wlos = K * (0 - ExSc);

                        game.setWdraw(String.valueOf(Math.round(Wdraw)));
                        game.setWwin(String.valueOf(Math.round(Wwin)));
                        game.setWlose(String.valueOf(Math.round(Wlos)));

                        double Bwin = K * (1 - (1 - ExSc));
                        double Bdraw = K * (0.5 - (1 - ExSc));
                        double Blos = K * (0 - (1 - ExSc));

                        game.setBdraw(String.valueOf(Math.round(Bdraw)));
                        game.setBwin(String.valueOf(Math.round(Bwin)));
                        game.setBlose(String.valueOf(Math.round(Blos)));

                        game.setMessage(theGame.getMessage());

                        if (user.equals(game.getBusername()))
                            game.setYou("black");
                        else if (user.equals(game.getWusername()))
                            game.setYou("white");

                        // I need to add sepctator , MayBe ?!

                        return game;
                    } else {
                        return ResponseEntity.status(HttpStatus.CONFLICT).body(
                                "a request could not be completed because it clashes with the current state of the target resource :(");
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
                        // Long wtime = Duration
                        // .between(LocalDateTime.parse(MoveRedis.get("time").toString()),
                        // LocalDateTime.now())
                        // .toMillis();
                        Long wtime = Long.parseLong(MoveRedis.get("time").toString());
                        Long remind = wtime
                                - (System.currentTimeMillis() - Long.parseLong(MoveRedis.get("whiteTime").toString()));
                        game.setWtime(remind.toString());
                        System.out.println("=====> Game Time W" + remind);

                        Long opponetTime = Long.parseLong(MoveRedis.get("blackTime").toString());
                        game.setBtime(opponetTime.toString());
                    }

                    else {
                        // Long btime = Duration
                        // .between(LocalDateTime.parse(MoveRedis.get("time").toString()),
                        // LocalDateTime.now())
                        // .toMillis();
                        Long btime = Long.parseLong(MoveRedis.get("time").toString());
                        Long remind = btime
                                - (System.currentTimeMillis() - Long.parseLong(MoveRedis.get("blackTime").toString()));
                        Long opponetTime = Long.parseLong(MoveRedis.get("whiteTime").toString());
                        game.setBtime(remind.toString());
                        game.setWtime(opponetTime.toString());
                        System.out.println("=====> Game Time B" + remind);
                    }
                }
                // String[] whiteCapture = MoveRedis.get("whiteCapture").toString().split(":");
                // String[] blackCapture = MoveRedis.get("blackCapture").toString().split(":");

                // game.setBlackCapture(blackCapture);
                // game.setWhiteCapture(whiteCapture);
            } else {
                game.setFen(chessRul.getFirstFen());
                game.setFrom("");
                game.setTo("");
                Long time = Duration
                        .between(LocalDateTime.parse((String) GameRedis.get("gameTime")), LocalDateTime.now())
                        .toMillis();
                Long remaind = Long.parseLong(GameRedis.get("whiteTime").toString()) - time;
                if (chessRul.getSideMove(chessRul.getFirstFen()) == Side.WHITE) {
                    game.setWtime(remaind.toString());
                    game.setBtime(GameRedis.get("blackTime").toString());
                } else {
                    game.setBtime(remaind.toString());
                    game.setWtime(GameRedis.get("whiteTime").toString());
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
            elo = String.valueOf((int) Double.parseDouble(s));
            game.setWelo(elo);

            String player = (String) GameRedis.get("white");

            // Calculate Elo rating System

            double whiteEx = Double.parseDouble(GameRedis.get("whiteExSc").toString());
            double BlackEx = Double.parseDouble(GameRedis.get("blackExSc").toString());

            // game.setBdraw(GameRedis.get("Bdraw").toString());
            game.setBdraw(String.valueOf(Math.round(Double.parseDouble(GameRedis.get("Bdraw").toString()))));
            game.setBlose(String.valueOf(Math.round(Double.parseDouble(GameRedis.get("Blos").toString()))));
            game.setBwin(String.valueOf(Math.round(Double.parseDouble(GameRedis.get("Bwin").toString()))));
            // game.setBlose(GameRedis.get("Blos").toString());
            // game.setBwin(GameRedis.get("Bwin").toString());

            // game.setWdraw(GameRedis.get("Wdraw").toString());
            // game.setWlose(GameRedis.get("Wlos").toString());
            // game.setWwin(GameRedis.get("Wwin").toString());

            game.setWdraw(String.valueOf(Math.round(Double.parseDouble(GameRedis.get("Wdraw").toString()))));
            game.setWlose(String.valueOf(Math.round(Double.parseDouble(GameRedis.get("Wlos").toString()))));
            game.setWwin(String.valueOf(Math.round(Double.parseDouble(GameRedis.get("Wwin").toString()))));

            if (player.equals(user)) {
                game.setYou("white");

                // // int K = Integer.parseInt(redis.opsForHash().get(GameKey,
                // "kfact").toString());
                // int K = 20;

                // // replace hard code K to number of games
                // double win = K * (1 - whiteEx);
                // double draw = K * (0.5 - whiteEx);
                // double los = K * (0 - whiteEx);
                // String Reating = String.valueOf(win) + ":" + String.valueOf(draw) + ":" +
                // String.valueOf(los);
                // redis.opsForHash().put(GameKey, "WReating", Reating);

                // String Message = String.format(
                // "Win %+d / Draw %+d / Lose %+d",
                // Math.round(win),
                // Math.round(draw),
                // Math.round(los));
                // game.setMessage(Message);
                // redis.opsForHash().put(GameKey, "Wwin", String.valueOf(Math.round(win)));
                // redis.opsForHash().put(GameKey, "Wdraw", String.valueOf(Math.round(draw)));
                // redis.opsForHash().put(GameKey, "Wlos", String.valueOf(Math.round(los)));

                // game.setWdraw(String.valueOf(Math.round(draw)));
                // game.setWlose(String.valueOf(Math.round(los)));
                // game.setWwin(String.valueOf(Math.round(win)));

                // game.setBdraw(String.valueOf(Math.round(GameRedis.get("Bdraw").to)));
                // game.setBlose(String.valueOf(Math.round(los)));
                // game.setBwin(String.valueOf(Math.round(win)));

            } else if (GameRedis.get("black").equals(user)) {
                game.setYou("black");

                // // int K = Integer.parseInt(redis.opsForHash().get(GameKey,
                // "kfact").toString());
                // int K = 20;
                // double win = K * (1 - BlackEx);
                // double draw = K * (0.5 - BlackEx);
                // double los = K * (0 - BlackEx);
                // String Reating = String.valueOf(win) + ":" + String.valueOf(draw) + ":" +
                // String.valueOf(los);
                // redis.opsForHash().put(GameKey, "BReating", Reating);
                // String Message = String.format(
                // "Win %+d / Draw %+d / Lose %+d",
                // Math.round(win),
                // Math.round(draw),
                // Math.round(los));

                // game.setMessage(Message);

                // redis.opsForHash().put(GameKey, "Bwin", String.valueOf(Math.round(win)));
                // redis.opsForHash().put(GameKey, "Bdraw", String.valueOf(Math.round(draw)));
                // redis.opsForHash().put(GameKey, "Blos", String.valueOf(Math.round(los)));
                // game.setBdraw(String.valueOf(Math.round(draw)));
                // game.setBlose(String.valueOf(Math.round(los)));
                // game.setBwin(String.valueOf(Math.round(win)));

            }

            game.setBimage((String) GameRedis.get("blackImage"));
            game.setBusername((String) GameRedis.get("black"));
            elo = String.valueOf((int) Double.parseDouble((String) GameRedis.get("blackElo")));
            game.setBelo(elo);

            // player => "color : gameId : game type" => "white:1:rapid";
            // String keyW = "white:" + game.getId() + ":" + game.getGame_type();
            // String keyB = "black:" + game.getId() + ":" + game.getGame_type();
            // if (redis.opsForZSet().score(OfflineKey, keyW) != null) {
            // game.setPlayerStatus("disconnect");
            // game.setPlayer("white");
            // game.setPlayerTime(redis.opsForZSet().score(OfflineKey, keyW).toString());
            // }
            // else if (redis.opsForZSet().score(OfflineKey, keyB) != null) {
            // game.setPlayerStatus("disconnect");
            // game.setPlayer("black");
            // game.setPlayerTime(redis.opsForZSet().score(OfflineKey, keyB).toString());
            // }

            System.out.println("WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW");
            // game.printGame();
            return game;
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Something is Wrong in your request");
        }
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
        res.put("animation", String.valueOf(gameSettings.isAnimation()));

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
    public Object getGameChat(@PathVariable Long gameId, @CookieValue("accessToken") String cookie,
            @RequestParam(defaultValue = "0") Integer pageNumber) {

        try {
            Long userId = (long) 0;
            String type = "spectators";

            Page<Chat> gameChat = null;

            if (!jwt.validatToken(cookie)) {
                return ResponseEntity.status(403).body("Unauthorized!");
            } else {
                userId = jwt.extractUserId(cookie);
            }

            Integer pageN = pageNumber >= 0 ? pageNumber : 0;
            if (pageN >= Integer.MAX_VALUE) {

            }
            PageRequest pagination = PageRequest.of(pageN, 10);

            if (redis.hasKey("Games:rapid:" + gameId)) {
                Long whiteId = Long.parseLong(redis.opsForHash().get("Games:rapid:" + gameId, "whiteId").toString());
                Long blackId = Long.parseLong(redis.opsForHash().get("Games:rapid:" + gameId, "blackId").toString());
                if (whiteId.equals(userId) || blackId.equals(userId)) {
                    type = "game";
                    gameChat = chatRepo.findByRoomIdAndType(gameId, type, pagination);
                } else
                    gameChat = chatRepo.findByRoomId(gameId, pagination);
            } else if (redis.hasKey("Games:bullet:" + gameId)) {
                Long whiteId = Long.parseLong(redis.opsForHash().get("Games:bullet:" + gameId, "whiteId").toString());
                Long blackId = Long.parseLong(redis.opsForHash().get("Games:bullet:" + gameId, "blackId").toString());
                if (whiteId.equals(userId) || blackId.equals(userId)) {
                    type = "game";
                }

                gameChat = chatRepo.findByRoomIdAndType(gameId, type, pagination);
            } else if (redis.hasKey("Games:blitz:" + gameId)) {
                Long whiteId = Long.parseLong(redis.opsForHash().get("Games:blitz:" + gameId, "whiteId").toString());
                Long blackId = Long.parseLong(redis.opsForHash().get("Games:blitz:" + gameId, "blackId").toString());
                if (whiteId.equals(userId) || blackId.equals(userId)) {
                    type = "game";
                }

                gameChat = chatRepo.findByRoomIdAndType(gameId, type, pagination);
            } else {
                gameChat = chatRepo.findByRoomId(gameId, pagination);
            }

            if (gameChat.isEmpty())
                return ResponseEntity.noContent().build();

            // List<ChatDto> res = new ArrayList<>();
            List<Map<String, Object>> game = new ArrayList<>();

            for (Chat chat : gameChat) {
                // ChatDto newChat = new ChatDto();

                Map<String, Object> newChat = new HashMap<>();

                String username = chat.getSenderId() == null ? "deleted"
                        : userRepo.findFirstByUserId(chat.getSenderId()).getUsername();
                // newChat.setId(chat.getId());
                // newChat.setMessage(chat.getMessage());
                // newChat.setTime(chat.getTime() == null ? new Timestamp(0) : chat.getTime());
                // newChat.setUsername(username);
                // newChat.setLast(false);
                newChat.put("id", chat.getId());
                newChat.put("username", username);
                newChat.put("message", chat.getMessage());
                newChat.put("time", chat.getTime());
                newChat.put("type", chat.getType());


                game.add(newChat);
            }

            HashMap<String, Object> response = new HashMap<>();

            response.put("message", game);
            response.put("isLast", gameChat.isLast());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(400).body("bad argument");
        }
    }

}
