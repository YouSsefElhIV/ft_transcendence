package com.ft_chess.ft_trans.services;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ft_chess.ft_trans.DTO.MovesHistory;
import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Moves;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.MoveRepository;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.github.bhlangonijr.chesslib.Side;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GameService {
    private final StringRedisTemplate redis;
    private final SimpMessagingTemplate message;
    private final UserRepo userRepo;
    private final EloRepo eloRepo;
    private final GameRepo gameRepo;
    private final chessRules chess;
    private final RatingService ratingService;
    private final MoveRepository moveRepo;
    private final ObjectMapper mapper;

    public Map<String, Long> getPlayersTime(String GameType, Long GameId, String color) {
        Map<String, Long> res = new HashMap<>();
        String MoveKey = "Moves:" + GameType + ":" + GameId;

        Object BlackTimeRaw = redis.opsForHash().get(MoveKey, "blackTime");
        Object WhiteTimeRaw = redis.opsForHash().get(MoveKey, "whiteTime");
        Object TimeRaw = redis.opsForHash().get(MoveKey, "time");
        Long btime = (long) 60000;
        Long wtime = (long) 60000;

        if (BlackTimeRaw != null && WhiteTimeRaw != null && TimeRaw != null) {
            Long BlackTime = Long.parseLong(BlackTimeRaw.toString());
            Long WhiteTime = Long.parseLong(WhiteTimeRaw.toString());
            String Time = TimeRaw.toString();

            Long timenow = Duration.between(LocalDateTime.parse(Time), LocalDateTime.now()).toMillis();

            if (color.equals("white")) {
                btime = BlackTime;
                wtime = Math.max(0, WhiteTime - timenow);
            } else {
                wtime = WhiteTime;
                btime = Math.max(0, BlackTime - timenow);
            }
        }

        res.put("BlackTime", btime);
        res.put("WhiteTime", wtime);

        return res;
    }

    public void createNewGame(Long playerId, Long opponentId, double playerElo, double opponentElo, String gameType,
            String customTime) {

        List<Games> playing1 = gameRepo.findByBlackIdAndStatus(playerId, "PLAYING");
        List<Games> playing2 = gameRepo.findByWhiteIdAndStatus(playerId, "PLAYING");
        List<Games> playing3 = gameRepo.findByBlackIdAndStatus(opponentId, "PLAYING");
        List<Games> playing4 = gameRepo.findByWhiteIdAndStatus(opponentId, "PLAYING");
        if (!playing1.isEmpty() || !playing2.isEmpty() || !playing3.isEmpty() || !playing4.isEmpty()) {
            String username = userRepo.findFirstByUserId(playerId).getUsername();
            String opponent = userRepo.findFirstByUserId(opponentId).getUsername();
            Map<String, String> res = Map.of(
                    "type", "challengeRejected",
                    "reason", "busy");
            message.convertAndSendToUser(username, "/topic/notification", res);
            message.convertAndSendToUser(opponent, "/topic/notification", res);
            return;
        }

        List<String> GAME_TYPES = List.of("rapid", "blitz", "bullet");
        for (String type : GAME_TYPES) {
            Set<String> members = redis.opsForZSet().range("Matchmaking:" + type, 0, -1);
            if (members == null)
                continue;
            for (String m : members) {
                String id = m.split(":")[0];
                if (id.equals(playerId.toString()) || id.equals(opponentId.toString())) {
                    redis.opsForZSet().remove("Matchmaking:" + type, m);
                    redis.opsForHash().delete("Matchmaking:" + type + ":Time", m);
                }
            }
            redis.opsForHash().delete("Matchmaking", playerId.toString());
            redis.opsForHash().delete("Matchmaking", opponentId.toString());
        }
        String player = userRepo.findFirstByUserId(playerId).getUsername();
        String opponent = userRepo.findFirstByUserId(opponentId).getUsername();

        if (opponentElo == 0) {
            opponentElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(opponentId, gameType).get().getRatingValue();
        }

        Games game = new Games();
        Random random = new Random();
        double BlackElo;
        double WhiteElo;

        if (random.nextBoolean()) {
            game.setWhiteId(playerId);
            game.setBlackId(opponentId);
            BlackElo = opponentElo;
            WhiteElo = playerElo;
            game.setBlackElo(BlackElo);
            game.setWhiteElo(WhiteElo);
        } else {
            game.setWhiteId(opponentId);
            game.setBlackId(playerId);
            WhiteElo = opponentElo;
            BlackElo = playerElo;
            game.setBlackElo(BlackElo);
            game.setWhiteElo(WhiteElo);
        }

        game.setGameType(gameType);
        // game.setStatus("PLAYING");
        game.setStatus("WAITING");
        game.setTimeStamp(LocalDateTime.now());
        game.setMessage("This Game still playing");
        // game.setUId(null);

        double div = 1.0 + Math.pow(10, (BlackElo - WhiteElo) / 400.0); // (1 + 10 ^ (R2 - R1) / 400)
        double ExSc = 1.0 / div;
        int K = 20;

        game.setWhiteEx(ExSc);
        game.setBlackEx(1 - ExSc);
        // if (gameRepo.findByBlackIdAndStatus(playerId, "FINISHED").size() +
        // gameRepo.findByWhiteIdAndStatus(playerId, "FINISHED").size() <= 5)
        // K = 36;

        game.setKfact(K);

        double Wwin = K * (1 - ExSc);
        double Wdraw = K * (0.5 - ExSc);
        double Wlos = K * (0 - ExSc);

        double Bwin = K * (1 - (1 - ExSc));
        double Bdraw = K * (0.5 - (1 - ExSc));
        double Blos = K * (0 - (1 - ExSc));

        Map<String, String> values = new HashMap<>();

        values.put("white", userRepo.findFirstByUserId(game.getWhiteId()).getUsername());
        values.put("black", userRepo.findFirstByUserId(game.getBlackId()).getUsername());
        values.put("whiteId", game.getWhiteId().toString());
        values.put("blackId", game.getBlackId().toString());
        values.put("blackElo", String.valueOf(BlackElo));
        values.put("whiteElo", String.valueOf(WhiteElo));
        values.put("gameTime", game.getTimeStamp().toString());
        values.put("Wwin", String.valueOf(Wwin));
        values.put("Wdraw", String.valueOf(Wdraw));
        values.put("Wlos", String.valueOf(Wlos));

        values.put("Bwin", String.valueOf(Bwin));
        values.put("Bdraw", String.valueOf(Bdraw));
        values.put("Blos", String.valueOf(Blos));

        // values.put("move", null);

        if ("rapid".equals(gameType)) { // time = 10 - 60 min

            // if (customTime != null) {
            String[] config = customTime.split(":");
            String baseTime = config[0];
            String additionTime = config[1];
            values.put("blackTime", baseTime);
            values.put("whiteTime", baseTime);
            values.put("addTime", additionTime);
            game.setInitialTime(Long.valueOf(baseTime));
            game.setIncrement(Long.parseLong(additionTime));
            // } else {
            // values.put("blackTime", "600000");
            // values.put("whiteTime", "600000");
            // }

        } else if ("blitz".equals(gameType)) { // time = 3 - 10 min
            // if (customTime != null) {
            String[] config = customTime.split(":");
            String baseTime = config[0];
            String additionTime = config[1];
            values.put("blackTime", baseTime);
            values.put("whiteTime", baseTime);
            values.put("addTime", additionTime);
            game.setInitialTime(Long.valueOf(baseTime));
            game.setIncrement(Long.parseLong(additionTime));
            // } else {
            // values.put("blackTime", "180000");
            // values.put("whiteTime", "180000");
            // }
        } else if ("bullet".equals(gameType)) { // time = 1 - 3 min
            // if (customTime != null) {
            String[] config = customTime.split(":");
            String baseTime = config[0];
            String additionTime = config[1];
            values.put("blackTime", baseTime);
            values.put("whiteTime", baseTime);
            values.put("addTime", additionTime);
            game.setInitialTime(Long.valueOf(baseTime));
            game.setIncrement(Long.parseLong(additionTime));
            // } else {
            // values.put("blackTime", "60000");
            // values.put("whiteTime", "60000");
            // }
        }

        Games save = gameRepo.save(game);

        values.put("moveNumber", "0");
        values.put("FEN", chess.getFirstFen());
        values.put("turn", "white");
        values.put("blackCapture", "");
        values.put("whiteCapture", "");
        values.put("blackImage", userRepo.findFirstByUserId(save.getBlackId()).getImage());
        values.put("whiteImage", userRepo.findFirstByUserId(save.getWhiteId()).getImage());
        values.put("whiteExSc", String.valueOf(ExSc));
        values.put("blackExSc", String.valueOf(1 - ExSc));
        values.put("kfact", String.valueOf(save.getKfact()));
        String gameKey = "Games:" + gameType + ":" + save.getGameId();
        String moveKey = "Moves:" + gameType + ":" + save.getGameId();
        String sanKey = moveKey + ":SAN";
        redis.unlink(moveKey);
        redis.unlink(sanKey);
        redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");

        redis.opsForHash().putAll(gameKey, values);

        Map<String, String> response = new HashMap<>();
        response.put("status", "FOUND");
        response.put("message", "A PLAYER WAS FOUND");
        response.put("id", save.getGameId().toString());
        response.put("type", save.getGameType());
        message.convertAndSendToUser(player, "/queue/matchmaking", response);
        message.convertAndSendToUser(opponent, "/queue/matchmaking", response);

    }

    @Transactional
    // @Async // <- I can remove this !!
    public void saveGame(Long gameId, String gameType, String fen, Side turn, Map<Object, Object> gameRedis) {
        String GameKey = "Games:" + gameType + ":" + gameId;
        String MoveKey = "Moves:" + gameType + ":" + gameId;
        String MoveHistoryKey = MoveKey + ":SAN";

        Games game = gameRepo.findByGameId(gameId)
                .orElseThrow(() -> new IllegalStateException("No game are Waiting in DB!!!"));
        Map<Object, Object> moveRedis = redis.opsForHash().entries(MoveKey);
        long btime = 600000;
        long wtime = 600000;
        long timenow = 0;
        if (moveRedis.containsKey("time")) {
            Long lastMove = Long.parseLong(moveRedis.get("time").toString());
            timenow = System.currentTimeMillis() - lastMove;
        } else {
            timenow = Duration
                    .between(LocalDateTime.parse(gameRedis.get("gameTime").toString()), LocalDateTime.now())
                    .toMillis();
        }

        if (game.getStatus().equals("WAITING"))
            game.setStatus("PLAYING");

        if (chess.isCheckMate(fen)) {

            String colore = null;

            Long prevBTime = moveRedis.containsKey("blackTime")
                    ? Long.parseLong(moveRedis.get("blackTime").toString())
                    : Long.parseLong(gameRedis.get("blackTime").toString());
            Long prevWTime = moveRedis.containsKey("whiteTime")
                    ? Long.parseLong(moveRedis.get("whiteTime").toString())
                    : Long.parseLong(gameRedis.get("whiteTime").toString());
            if (turn == Side.WHITE) {
                game.setResult("white win");
                game.setMessage("Checkmate. White wins. Flawless victory.");

                // -------[ Add new Reating for white if win and else for black ]----------

                ratingService.WinnerRating(game.getWhiteId(), game.getBlackId(),
                        game.getGameId(), "white",
                        game.getGameType(), gameRedis);

                // -------[ Add new Reating for white if win and else for black]-----------

                colore = "white";
                wtime = Math.max(0, prevWTime - timenow);
                btime = prevBTime;

            } else {
                game.setResult("black win");
                game.setMessage("Checkmate. Black wins. The King has fallen.");

                // ------[ Add new Reating for Black if win and else for white ]-----------

                ratingService.WinnerRating(game.getBlackId(), game.getWhiteId(),
                        game.getGameId(), "black", game.getGameType(), gameRedis);

                // ------[ Add new Reating for Black if win and else for white ]------------

                colore = "black";
                btime = Math.max(0, prevBTime - timenow);
                wtime = prevWTime;
            }
            game.setStatus("FINISHED");
            game.setReason("checkmate");
            game.setBlackTime(btime);
            game.setWhiteTime(wtime);

            Map<String, String> resOne = new HashMap<>();
            resOne.put("status", "FINISHED");
            // resOne.put("Btime", String.valueOf(btime));
            // resOne.put("Wtime", String.valueOf(wtime));
            resOne.put("effect", "check");
            resOne.put("gameOver", "true");

            if (colore.equals("white")) {
                resOne.put("winner", gameRedis.get("white").toString());
                resOne.put("message", "Checkmate. White wins. Flawless victory.");
            } else {
                resOne.put("winner", gameRedis.get("black").toString());
                resOne.put("message", "Checkmate. Black wins. The King has fallen.");
            }

            // resOne.put("Welo", String.valueOf(Welo));
            // resOne.put("Belo", String.valueOf(Belo));

            resOne.put("btime", String.valueOf(btime));
            resOne.put("wtime", String.valueOf(wtime));

            message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", resOne);

            gameRepo.save(game);

            redis.unlink(GameKey);
            redis.unlink(MoveKey);
            redis.unlink(MoveHistoryKey);
            redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
        }
        if (chess.isStaleMate(fen)) {
            Long prevBTime = moveRedis.containsKey("blackTime")
                    ? Long.parseLong(moveRedis.get("blackTime").toString())
                    : Long.parseLong(gameRedis.get("blackTime").toString());
            Long prevWTime = moveRedis.containsKey("whiteTime")
                    ? Long.parseLong(moveRedis.get("whiteTime").toString())
                    : Long.parseLong(gameRedis.get("whiteTime").toString());
            ratingService.DrawRating(game.getWhiteId(), game.getBlackId(),
                    game.getGameId(), game.getGameType(), gameRedis);

            if (turn == Side.WHITE) {
                wtime = Math.max(0, prevWTime - timenow);
                btime = prevBTime;
            } else {
                btime = Math.max(0, prevBTime - timenow);
                wtime = prevWTime;
            }

            game.setBlackTime(btime);
            game.setWhiteTime(wtime);

            Map<String, String> resTwo = new HashMap<>();
            resTwo.put("status", "DRAW");
            resTwo.put("message", "Stalemate. A battle without a victor.");
            resTwo.put("btime", String.valueOf(btime));
            resTwo.put("wtime", String.valueOf(wtime));

            message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", resTwo);
            game.setResult("draw");
            game.setStatus("FINISHED");
            game.setMessage("Stalemate. A battle without a victor.");
            game.setReason("stalemate");
            gameRepo.save(game);
            redis.unlink(GameKey);
            redis.unlink(MoveKey);
            redis.unlink(MoveHistoryKey);
            redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
        } else if (chess.isDraw(fen)) {

            // ratingService.DrawRating(game.getWhiteId(), game.getBlackId(),
            //         game.getGameId(), game.getGameType(), gameRedis);
            Map<String, String> resThree = new HashMap<>();

            Long prevBTime = moveRedis.containsKey("blackTime")
                    ? Long.parseLong(moveRedis.get("blackTime").toString())
                    : Long.parseLong(gameRedis.get("blackTime").toString());
            Long prevWTime = moveRedis.containsKey("whiteTime")
                    ? Long.parseLong(moveRedis.get("whiteTime").toString())
                    : Long.parseLong(gameRedis.get("whiteTime").toString());
            ratingService.DrawRating(game.getWhiteId(), game.getBlackId(),
                    game.getGameId(), game.getGameType(), gameRedis);

            if (turn == Side.WHITE) {
                wtime = Math.max(0, prevWTime - timenow);
                btime = prevBTime;
            } else {
                btime = Math.max(0, prevBTime - timenow);
                wtime = prevWTime;
            }

            game.setBlackTime(btime);
            game.setWhiteTime(wtime);

            resThree.put("status", "DRAW");
            resThree.put("message", "Dead position. The war ends in a draw.");
            resThree.put("btime", String.valueOf(btime));
            resThree.put("wtime", String.valueOf(wtime));

            message.convertAndSend("/topic/game/" + gameType + "/" + gameId + "/status", resThree);

            game.setResult("draw");
            game.setStatus("FINISHED");
            game.setMessage("Dead position. The war ends in a draw.");
            game.setReason("stalemate");
            gameRepo.save(game);
            redis.unlink(GameKey);
            redis.unlink(MoveKey);
            redis.unlink(MoveHistoryKey);
            redis.unlink("Games:" + gameType + ":" + gameId + ":moveCount");
        }

    }

    @Transactional
    @Async
    public void saveGameMove(Long gameId, String gameType, String symbole, Map<String, String> moveData,
            Map<Object, Object> moveRedis) {
        String GameKey = "Games:" + gameType + ":" + gameId;
        String MoveKey = "Moves:" + gameType + ":" + gameId;
        String MoveHistoryKey = MoveKey + ":SAN";

        String turn = moveData.get("turn");

        Moves dataMove = new Moves();
        Long MovesSize = redis.opsForHash().size(MoveKey);
        Long moveNumber = redis.opsForValue().increment("Games:" + gameType + ":" + gameId + ":moveCount");

        if ("white".equals(turn)) {
            Object w = redis.opsForHash().get(GameKey, "whiteId");
            if (w != null)
                dataMove.setPlayerId(Long.valueOf(w.toString()));
        } else {
            Object b = redis.opsForHash().get(GameKey, "blackId");
            if (b != null)
                dataMove.setPlayerId(Long.valueOf(b.toString()));
        }
        if (MovesSize != null && MovesSize > 0) {

            Long btime = moveRedis.containsKey("blackTime") ? Long.parseLong(moveRedis.get("blackTime").toString())
                    : 600000;
            Long wtime = moveRedis.containsKey("whiteTime") ? Long.parseLong(moveRedis.get("whiteTime").toString())
                    : 600000;

            dataMove.setBlackTime(btime);
            dataMove.setWhiteTime(wtime);
            String Wpiece = moveRedis.containsKey("whiteCapture")
                    ? moveRedis.get("whiteCapture").toString()
                    : null;
            if (Wpiece != null) {
                dataMove.setWhiteCapture(Wpiece.split(":"));
            }
            String Bpiece = moveRedis.containsKey("blackCapture")
                    ? moveRedis.get("blackCapture").toString()
                    : null;
            if (Bpiece != null) {
                dataMove.setBlackCapture(Bpiece.split(":"));
            }

        }
        dataMove.setFen(moveData.get("fen")); // cheange it to use CHess lib
        dataMove.setGameId(gameId);
        dataMove.setMoveFrom(moveData.get("from"));
        // dataMove.setPlayerId((long) 1);
        dataMove.setMoveNumber(moveNumber);
        dataMove.setMoveTo(moveData.get("to"));
        dataMove.setMoveValue(moveData.get("from") + moveData.get("to")); // change it to use chess lib
        // dataMove.setPlayerId((long) 1);
        dataMove.setSan(moveData.get("san")); // change it to use chess lib
        dataMove.setTimeStamp(LocalDateTime.now());
        dataMove.setUci(moveData.get("uci")); // change it to use chess lib
        moveRepo.save(dataMove);

        try {
            MovesHistory moves = new MovesHistory(dataMove.getSan(), dataMove.getFen(),
                    dataMove.getBlackTime().toString(), dataMove.getWhiteTime().toString(), dataMove.getMoveFrom(),
                    dataMove.getMoveTo(), dataMove.getBlackCapture(), dataMove.getWhiteCapture());

            String data = mapper.writeValueAsString(moves);
            redis.opsForList().rightPush(MoveHistoryKey, data);
        } catch (Exception e) {

        }
    }

}
