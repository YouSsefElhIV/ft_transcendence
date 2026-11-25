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
    public Object GetStartedGame(@RequestBody GameDto entity, @CookieValue("accessToken") String cookie) {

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
                        if (theGame.getBlackTime() != null) {
                            game.setBtime(theGame.getBlackTime().toString());
                            game.setWtime(theGame.getWhiteTime().toString());
                        } else {
                            game.setBtime(lastMove.getBlackTime().toString());
                            game.setWtime(lastMove.getWhiteTime().toString());
                        }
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
                            if ("resign".equals(theGame.getReason()) || "draw".equals(theGame.getResult())
                                    && i + 1 == allMoves.size() && theGame.getBlackTime() != null) {
                                movesHistory[i] = new MovesHistory(san, fen, String.valueOf(theGame.getBlackTime()),
                                        String.valueOf(theGame.getWhiteTime()), From, To,
                                        allMoves.get(i).getBlackCapture(),
                                        allMoves.get(i).getWhiteCapture());
                            }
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

                        // double ExSc = 1.0 / div;
                        double ExSc = theGame.getWhiteEx();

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
                        game.setInitialTime(theGame.getInitialTime());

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
                        movesHistory[i] = movesH;

                    }
                    game.setMoves(movesHistory);
                } catch (Exception e) {
                    System.err.println(e.getMessage());
                }

                game.setFen(MoveRedis.get("FEN").toString());
                game.setFrom(MoveRedis.get("from").toString());
                game.setTo(MoveRedis.get("to").toString());
                if (redis.opsForHash().hasKey(GameKey, "gameTime")) {

                    if (chessRul.getSideMove(MoveRedis.get("FEN").toString()) == Side.WHITE) {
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
                    }
                }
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
            game.setAdditionTime(
                    GameRedis.get("addTime") != null ? Long.valueOf(GameRedis.get("addTime").toString()) : 0);

            game.setUsername(user);

            game.setWimage((String) GameRedis.get("whiteImage"));
            game.setWusername((String) GameRedis.get("white"));
            game.setInitialTime(Long.valueOf(GameRedis.get("whiteTime").toString()));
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

            } else if (GameRedis.get("black").equals(user)) {
                game.setYou("black");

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
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Something is Wrong in your request");
        }
    }

    @GetMapping("/setting")
    @Transactional
    public Object gameSettings(@CookieValue("accessToken") String cookie) {

        Map<String, String> res = new HashMap<>();
        Long userId = jwt.extractUserId(cookie);

        // GameSettings gameSetting =
        // gameSettingRepo.findById(user.getUserId()).orElseThrow(() -> new
        // UsernameNotFoundException("Game not found!"));
        // // if (gameSettingsOp.)

        GameSettings gameSettings = gameSettingRepo.findByPlayerId(userId).orElseGet(() -> {
            GameSettings setting = new GameSettings();
            setting.setAutoQueen(true);
            setting.setPlayerId(userId);
            setting.setPreMove(true);
            setting.setSoundEffect(true);
            setting.setAnimation(false);
            setting.setLegalMoves(true);
            setting.setTheme(1);

            return gameSettingsRepo.save(setting);
        });
        res.put("autoQueen", String.valueOf(gameSettings.isAutoQueen()));
        res.put("preMove", String.valueOf(gameSettings.isPreMove()));
        res.put("soundEffect", String.valueOf(gameSettings.isSoundEffect()));
        res.put("legalMoves", String.valueOf(gameSettings.isLegalMoves()));
        res.put("animation", String.valueOf(gameSettings.isAnimation()));
        res.put("theme", String.valueOf(gameSettings.getTheme()));

        // System.out.println(res);

        return res;
    }

    @PostMapping("/save/setting")
    public Object saveSetting(@RequestBody GameSettingDTO entity, @CookieValue("accessToken") String cookie) {
        Long userId = jwt.extractUserId(cookie);

        // GameSettings setting = new GameSettings();
        GameSettings setting = gameSettingRepo.findByPlayerId(userId).orElse(null);
        if (setting == null) {
            return ResponseEntity.status(404).body("No setting found !");
        }

        if (entity.getTheme() <= 0 || entity.getTheme() > 5)
            return ResponseEntity.badRequest().body("Invalid Request");

        setting.setAutoQueen(entity.isAutoQueen());
        setting.setPreMove(entity.isPreMove());
        setting.setSoundEffect(entity.isSoundEffect());
        setting.setLegalMoves(entity.isLegalMoves());
        setting.setAnimation(entity.isAnimation());
        setting.setTheme(entity.getTheme());

        gameSettingRepo.save(setting);

        return ResponseEntity.ok().body("Settings update successfully");
    }

    @GetMapping("/{gameType}/{gameId}/chat")
    public Object getGameChat(@PathVariable Long gameId, @PathVariable String gameType, @CookieValue("accessToken") String cookie,
            @RequestParam(defaultValue = "0") Integer page) {

        String GameKey = "Games:" + gameType + ":" + gameId;

        try {
            Long userId = (long) 0;
            // String type = "spectators";

            if (!jwt.validatToken(cookie)) {
                return ResponseEntity.status(403).body("Unauthorized!");
            } else {
                userId = jwt.extractUserId(cookie);
            }

            Games isGameInDB = gameRepo.findByGameIdAndType(Long.valueOf(gameId), gameType).orElse(null);
            if (isGameInDB == null) {
                return ResponseEntity.status(404).body("Game doesn't exist !");
            }

            Integer pageN = page >= 0 ? page : 0;
            PageRequest pagination = PageRequest.of(pageN, 20);

            // if (Boolean.TRUE.equals(redis.hasKey(GameKey))) {
            //     Long whiteId = Long.parseLong(redis.opsForHash().get(GameKey, "whiteId").toString());
            //     Long blackId = Long.parseLong(redis.opsForHash().get(GameKey, "blackId").toString());
            //     if (whiteId.equals(userId) || blackId.equals(userId)) {
            //         // type = "game";
            //         gameChat = chatRepo.findByRoomIdAndType(gameId, type, pagination);
            //     } else
            //         gameChat = chatRepo.findByRoomIdAndType(gameId, type, pagination);
            // } else {
            //     gameChat = chatRepo.findByRoomIdForGame(gameId, pagination);
            // }
            
            Page<Chat> gameChat =  chatRepo.findByRoomIdAndType(gameId, "game", pagination);

            if (gameChat.isEmpty())
                return ResponseEntity.noContent().build();

            // List<ChatDto> res = new ArrayList<>();
            List<Map<String, Object>> game = new ArrayList<>();

            for (Chat chat : gameChat) {
                // ChatDto newChat = new ChatDto();

                Map<String, Object> newChat = new HashMap<>();

                String username = chat.getSenderId() == null ? "deleted"
                        : userRepo.findFirstByUserId(chat.getSenderId()).getUsername();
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

    @GetMapping("/{gameType}/{gameId}/spectator/chat")
    public Object getGameSpectatorChat(@PathVariable Long gameId, @PathVariable String gameType, @CookieValue("accessToken") String cookie,
            @RequestParam(defaultValue = "0") Integer page) {

        String GameKey = "Games:" + gameType + ":" + gameId;

        try {
            Long userId = (long) 0;

            if (!jwt.validatToken(cookie)) {
                return ResponseEntity.status(403).body("Unauthorized!");
            } else {
                userId = jwt.extractUserId(cookie);
            }
            
            Games isGameInDB = gameRepo.findByGameIdAndType(Long.valueOf(gameId), gameType).orElse(null);
            if (isGameInDB == null) {
                return ResponseEntity.status(404).body("Game doesn't exist !");
            }

            Integer pageN = page >= 0 ? page : 0;
            PageRequest pagination = PageRequest.of(pageN, 20);

            if (Boolean.TRUE.equals(redis.hasKey(GameKey))) {
                Long whiteId = Long.parseLong(redis.opsForHash().get(GameKey, "whiteId").toString());
                Long blackId = Long.parseLong(redis.opsForHash().get(GameKey, "blackId").toString());
                if (whiteId.equals(userId) || blackId.equals(userId)) {
                    return ResponseEntity.status(403).body("Unauthorized to see spectators chat!");
                }
            }
            
            Page<Chat> gameChat =  chatRepo.findByRoomIdAndType(gameId, "spectators", pagination);

            if (gameChat.isEmpty())
                return ResponseEntity.noContent().build();

            // List<ChatDto> res = new ArrayList<>();
            List<Map<String, Object>> game = new ArrayList<>();

            for (Chat chat : gameChat) {
                // ChatDto newChat = new ChatDto();

                Map<String, Object> newChat = new HashMap<>();

                String username = chat.getSenderId() == null ? "deleted"
                        : userRepo.findFirstByUserId(chat.getSenderId()).getUsername();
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
