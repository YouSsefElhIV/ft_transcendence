package com.ft_chess.ft_trans.controllers;

import java.security.Principal;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ft_chess.ft_trans.DTO.ChatDto;
import com.ft_chess.ft_trans.DTO.MovesData;
import com.ft_chess.ft_trans.DTO.MovesHistory;
import com.ft_chess.ft_trans.entities.Chat;
import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Moves;
import com.ft_chess.ft_trans.entities.Player;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.ChatRepo;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.MoveRepository;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.services.MatchmakingService;
import com.ft_chess.ft_trans.services.chessRules;
import com.github.bhlangonijr.chesslib.Piece;
import com.github.bhlangonijr.chesslib.Side;
import com.github.bhlangonijr.chesslib.Square;
import com.github.bhlangonijr.chesslib.move.Move;
import com.modernmt.text.profanity.ProfanityFilter;

import lombok.AllArgsConstructor;

@Controller
@AllArgsConstructor
public class WebSocketController {

    private final SimpMessagingTemplate message;
    private final PlayerRepo playerRepo;
    private final UserRepo userRepo;
    private final MatchmakingService matchServ;
    private final GameRepo gameRepo;
    private final StringRedisTemplate redis;
    private final EloRepo eloRepo;
    private final chessRules chess;
    private final MoveRepository moveRepo;
    private final ObjectMapper mapper;
    private final ChatRepo chatRepo;

    // @Autowired
    // public WebSocketController(SimpMessagingTemplate msg, PlayerRepo playerRepo,
    // UserRepo userRepo,
    // MatchmakingService matchS, GameRepo game, StringRedisTemplate redis,
    // EloRepo elo, chessRules chess, MoveRepository move) {
    // this.message = msg;
    // this.playerRepo = playerRepo;
    // this.userRepo = userRepo;
    // this.matchServ = matchS;
    // this.gameRepo = game;
    // this.redis = redis;
    // this.eloRepo = elo;
    // this.chess = chess;
    // this.moveRepo = move;
    // }

    @MessageMapping("/game/{gameId}/move")
    public void handlerGame(MovesData msg, Principal principal, @DestinationVariable String gameId) {

        String GameKey = "Games:rapid:" + gameId;
        String MoveKey = "Moves:rapid:" + gameId;
        String MoveHistoryKey = MoveKey + ":SAN";

        if (!redis.opsForHash().hasKey(GameKey, "white")) {
            Map<String, String> response = new HashMap<>();
            response.put("status", "Not acceptable");
            response.put("massage", "No game found");
            message.convertAndSendToUser(principal.getName(), "/game/" + gameId + "/status", response);
            return;
        }

        Map<Object, Object> gameRedis = redis.opsForHash().entries(GameKey);

        if (chess.checkMove(msg.getMoveTo(), msg.getMoveFrom(), msg.getPromotion(), msg.getOldfen())) {

            Side turn = chess.getSideMove(msg.getOldfen());
            String moveto = msg.getMoveTo();
            Square sq = Square.fromValue(moveto.toUpperCase());
            Piece capturedPiece = chess.getPiece(sq, msg.getOldfen());
            String symbole = null;
            if (capturedPiece != Piece.NONE)
                symbole = capturedPiece.getFanSymbol();
            // Long timeFirst = (long) 0;

            // timeFirst = Duration.between(LocalDateTime.parse((String)
            // gameRedis.get("gameTime")), LocalDateTime.now()).toMillis();

            if (turn == Side.WHITE) {
                if (!gameRedis.get("white").equals(principal.getName())) {
                    throw new IllegalStateException("Wait for opponent");
                }
            } else {
                if (!gameRedis.get("black").equals(principal.getName())) {
                    throw new IllegalStateException("Wait for opponent");
                }
            }

            Moves dataMove = new Moves();

            // List<Moves> lastMoves = moveRepo.findByGameId(Long.parseLong(gameId));

            Map<Object, Object> moveRedis = redis.opsForHash().entries(MoveKey);

            long btime = 600000;
            long wtime = 600000;

            // if (lastMoves != null && !lastMoves.isEmpty()) {
            Long MovesSize = redis.opsForHash().size(MoveKey);
            // if (redis.opsForHash().hasKey(MoveKey, "time")) {
            if (MovesSize != null && MovesSize > 0) {

                Long prevBTime = moveRedis.containsKey("blackTime")
                        ? Long.parseLong(moveRedis.get("blackTime").toString())
                        : 600000;
                Long prevWTime = moveRedis.containsKey("whiteTime")
                        ? Long.parseLong(moveRedis.get("whiteTime").toString())
                        : 600000;

                // btime = Long.parseLong(moveRedis.get("blackTime").toString());
                // wtime = Long.parseLong(moveRedis.get("whiteTime").toString());

                long timenow = Duration
                        .between(LocalDateTime.parse((String) moveRedis.get("time")), LocalDateTime.now()).toMillis();

                if (turn == Side.WHITE) {
                    wtime = Math.max(0, prevWTime - timenow);
                    btime = prevBTime;
                } else {
                    btime = Math.max(0, prevBTime - timenow);
                    wtime = prevWTime;
                }

                dataMove.setBlackTime(btime);
                dataMove.setWhiteTime(wtime);

                // for symbole of capture pieces !!!!
                List<String> captureList = new ArrayList<>();

                String[] pieces = moveRedis.get("blackCapture").toString().split(":");
                dataMove.setBlackCapture(pieces);
                pieces = moveRedis.get("whiteCapture").toString().split(":");
                dataMove.setWhiteCapture(pieces);
                if (symbole != null) {
                    if (turn == Side.WHITE) {
                        if (moveRedis.get("whiteCapture").toString().split(":").length != 0) {
                            captureList.addAll(Arrays.asList(moveRedis.get("whiteCapture").toString().split(":")));
                        }
                        captureList.add(symbole);
                        dataMove.setWhiteCapture(captureList.toArray(new String[0]));
                    } else {
                        if (moveRedis.get("blackCapture").toString().split(":").length != 0) {
                            captureList.addAll(Arrays.asList(moveRedis.get("blackCapture").toString().split(":")));
                        }
                        captureList.add(symbole);
                        dataMove.setBlackCapture(captureList.toArray(new String[0]));
                    }
                }

            }

            else {
                long timeFirst = Duration.between(
                        LocalDateTime.parse(gameRedis.get("gameTime").toString()),
                        LocalDateTime.now()).toMillis();

                if (turn == Side.WHITE) {
                    wtime = Math.max(0, 600000 - timeFirst);
                    btime = 600000;
                } else {
                    btime = Math.max(0, 600000 - timeFirst);
                    wtime = 600000;
                }
                dataMove.setBlackTime(btime);
                dataMove.setWhiteTime(wtime);
            }

            dataMove.setFen(msg.getNewfen());
            dataMove.setGameId(Long.parseLong(msg.getGameId()));
            dataMove.setMoveFrom(msg.getMoveFrom());
            dataMove.setMoveNumber((long) 100);
            dataMove.setMoveTo(msg.getMoveTo());
            dataMove.setMoveValue(msg.getMoveValue());
            dataMove.setPlayerId(Long.parseLong(msg.getPlayerId()));
            dataMove.setSan(msg.getSan());
            dataMove.setTimeStamp(LocalDateTime.now());
            dataMove.setUci(msg.getUci());
            moveRepo.save(dataMove);

            // String redisListValue = dataMove.getSan() + ":" + dataMove.getFen() + ":" +
            // dataMove.getBlackTime() + ":" + dataMove.getWhiteTime()
            // + ":" + dataMove.getMoveFrom() + ":" + dataMove.getMoveTo();

            // String redisListValue = mapper.writeValueAsString(moveRedis);
            try {
                MovesHistory MHistory = new MovesHistory(dataMove.getSan(), dataMove.getFen(),
                        dataMove.getBlackTime().toString(),
                        dataMove.getWhiteTime().toString(), dataMove.getMoveFrom(), dataMove.getMoveTo(),
                        dataMove.getBlackCapture(), dataMove.getWhiteCapture());

                String redisData = mapper.writeValueAsString(MHistory);
                redis.opsForList().rightPush(MoveKey + ":SAN", redisData);

            } catch (Exception e) {
                System.err.println(e.getLocalizedMessage());
            }

            // redis.opsForList().rightPush(MoveKey + ":SAN", redisListValue);
            List<String> allMoves = redis.opsForList().range(MoveHistoryKey, 0, -1);

            if (allMoves.size() > 0) {

                try {

                    MovesHistory[] moves = new MovesHistory[allMoves.size()];

                    for (int i = 0; i < allMoves.size(); i++) {

                        String MovesH = allMoves.get(i);
                        moves[i] = mapper.readValue(MovesH, MovesHistory.class);

                        // String[] ListValue = allMoves.get(i).split(":");
                        // if (ListValue.length == 6) {
                        // moves[i] = new MovesHistory(ListValue[0], ListValue[1], ListValue[2],
                        // ListValue[3], ListValue[4], ListValue[5]);
                        // }
                    }

                    msg.setMoves(moves);
                } catch (Exception e) {
                    System.err.println(e.getMessage());

                }
            }

            Map<String, String> redisData = new HashMap<>();

            redisData.put("moveId", dataMove.getMoveId().toString());
            redisData.put("moveNumber", "100");
            redisData.put("time", dataMove.getTimeStamp().toString());
            redisData.put("from", dataMove.getMoveFrom());
            redisData.put("to", dataMove.getMoveTo());
            redisData.put("player", dataMove.getPlayerId().toString());
            redisData.put("whiteTime", dataMove.getWhiteTime().toString());
            redisData.put("blackTime", dataMove.getBlackTime().toString());

            String newPiece = "";

            if (dataMove.getWhiteCapture() != null) {

                for (String piece : dataMove.getWhiteCapture()) {
                    if (!newPiece.equals(""))
                        newPiece = newPiece + ":" + piece;
                    else
                        newPiece = piece;
                }
            }

            redisData.put("whiteCapture", newPiece);

            newPiece = "";
            if (dataMove.getBlackCapture() != null) {
                for (String piece : dataMove.getBlackCapture()) {
                    if (!newPiece.equals(""))
                        newPiece = newPiece + ":" + piece;
                    else
                        newPiece = piece;
                }
            }

            redisData.put("blackCapture", newPiece);
            redisData.put("FEN", dataMove.getFen());
            redisData.put("SAN", dataMove.getSan());
            redis.opsForHash().putAll(MoveKey, redisData);

            msg.setBlackCapture(dataMove.getBlackCapture());
            msg.setWhiteCapture(dataMove.getWhiteCapture());
            msg.setBlackTime(dataMove.getBlackTime().toString());
            msg.setWhiteTime(dataMove.getWhiteTime().toString());

            // update game status from WAITING to PLAYING

            List<Games> saveGames = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId), "WAITING");
            if (saveGames != null && !saveGames.isEmpty()) {
                Games saveGame = saveGames.get(0);
                saveGame.setStatus("PLAYING");
                gameRepo.save(saveGame);
                Map<String, String> res = new HashMap<>();
                res.put("status", "PLAYING");
                message.convertAndSend("/topic/game/" + gameId + "/status", res);
            }

            if (chess.isCheckMate(msg.getNewfen())) {
                List<Games> getGames = gameRepo.findByGameId(Long.parseLong(gameId));
                if (getGames != null && !getGames.isEmpty()) {
                    Games currentGame = getGames.get(0);
                    String colore = null;
                    // currentGame.setResult();
                    if (turn == Side.WHITE) {
                        currentGame.setResult("white win");
                        colore = "white";
                    } else {
                        currentGame.setResult("black win");
                        colore = "black";
                    }
                    currentGame.setStatus("FINISHED");
                    gameRepo.save(currentGame);

                    // WWWWWW
                    redis.unlink(GameKey);
                    redis.unlink(MoveKey);
                    redis.unlink(MoveHistoryKey);

                    Map<String, String> res = new HashMap<>();
                    res.put("status", "FINISHED");
                    if (colore.equals("white"))
                        res.put("winner", gameRedis.get("white").toString());
                    else
                        res.put("winner", gameRedis.get("black").toString());
                    message.convertAndSend("/topic/game/" + gameId + "/status", res);
                }
            }
            if (chess.isStaleMate(msg.getNewfen())) {
                List<Games> getGames = gameRepo.findByGameId(Long.parseLong(gameId));
                if (getGames != null && !getGames.isEmpty()) {
                    Games currentGame = getGames.get(0);
                    currentGame.setResult("stalemate");
                    currentGame.setStatus("FINISHED");
                    gameRepo.save(currentGame);
                    redis.unlink(GameKey);
                    redis.unlink(MoveKey);
                    redis.unlink(MoveHistoryKey);
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "DRAW");
                    message.convertAndSend("/topic/game/" + gameId + "/status", res);
                }
            }
            if (chess.isDraw(msg.getNewfen())) {
                List<Games> getGames = gameRepo.findByGameId(Long.parseLong(gameId));
                if (getGames != null && !getGames.isEmpty()) {
                    Games currentGame = getGames.get(0);
                    currentGame.setResult("draw");
                    currentGame.setStatus("FINISHED");
                    gameRepo.save(currentGame);
                    redis.unlink(GameKey);
                    redis.unlink(MoveKey);
                    redis.unlink(MoveHistoryKey);
                    Map<String, String> res = new HashMap<>();
                    res.put("status", "DRAW");
                    message.convertAndSend("/topic/game/" + gameId + "/status", res);
                }
            }

            // System.out.println(msg.getBlackCapture());
            // System.out.println(msg.getWhiteCapture());
            message.convertAndSend("/topic/game/" + gameId + "/move", msg);
            return;

        }
        Map<String, String> response = new HashMap<>();
        response.put("status", "Not acceptable");
        response.put("massage", "Invalid Move");
        message.convertAndSendToUser(principal.getName(), "/game/" + gameId + "/move", response);
    }

    @MessageMapping("/game/{gameId}/draw")
    public void draw(Map<String, String> msg, Principal principal, @DestinationVariable String gameId) {
        String username = principal.getName();
        // List<Games> games = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId),
        // "PLAYING");

        String GameKey = "Games:rapid:" + gameId;
        String MoveKey = "Moves:rapid:" + gameId;
        String MoveHistoryKey = MoveKey + ":SAN";
        if (!redis.hasKey(GameKey) || !redis.hasKey(MoveKey) || !redis.hasKey(MoveHistoryKey))
            return ;
        List<Games> games = gameRepo.findByGameIdAndStatus(Long.parseLong(gameId), "PLAYING");


        // Map<Object, Object> gameRedis = redis.opsForHash().entries("Games:rapid:" +
        // gameId);
        Users user = userRepo.findFirstByUsername(username);
        List<Moves> lastMoves = moveRepo.findByGameId(Long.parseLong(gameId));

        // if (games != null && !games.isEmpty() && lastMoves != null &&
        // !lastMoves.isEmpty()) {
        Games game = games.get(0);
        String status = msg.get("status");

        if (status.equals("accept")) {
            game.setResult("draw");
            game.setStatus("FINISHED");
            gameRepo.save(game);
            Map<String, String> res = new HashMap<>();
            res.put("status", "DRAW");
            message.convertAndSend("/topic/game/" + gameId + "/status", res);
            redis.unlink(GameKey);
            redis.unlink(MoveKey);
            redis.unlink(MoveHistoryKey);
            return;
        }
        if (game.getBlackId() == user.getUserId()) {
            Users opponent = userRepo.findFirstByUserId(game.getWhiteId());

            if (status.equals("reject")) {
                Map<String, String> res = new HashMap<>();
                res.put("status", "reject");
                message.convertAndSendToUser(opponent.getUsername(), "/topic/game/" + gameId + "/status", res);
                return;
            }

            else {
                Map<String, String> res = new HashMap<>();
                res.put("status", "draw");
                message.convertAndSendToUser(opponent.getUsername(), "/topic/game/" + gameId + "/status", res);
                return;
            }
        } else if (game.getWhiteId() == user.getUserId()) {
            Users opponent = userRepo.findFirstByUserId(game.getBlackId());
            if (status.equals("reject")) {
                Map<String, String> res = new HashMap<>();
                res.put("status", "reject");
                message.convertAndSendToUser(opponent.getUsername(), "/topic/game/" + gameId + "/status", res);
                return;
            }

            else {
                Map<String, String> res = new HashMap<>();
                res.put("status", "draw");
                message.convertAndSendToUser(opponent.getUsername(), "/topic/game/" + gameId + "/status", res);
                return;
            }
        } else {
            message.convertAndSendToUser(username, "/topic/game/" + gameId + "/status", "Not allowed");
            return;
        }

        // }
    }

    // @MessageMapping("/game/{gameId}/start")
    // public startGame GameStart(Principal principal, @DestinationVariable String
    // gameId) {
    // // /app/game/wej22323 where the user send data
    // // /topic/game/wej22323 where the user reseve data
    // // System.out.println(msg);
    // // message.convertAndSend("/topic/game", msg);
    // // I don't need to use message.convertAndSend if I have the same endpoint in
    // /app and /topic
    // // the STOMP automaticaly do that for me if I return some value.
    // System.out.println(principal);
    // System.out.println(principal.getName());
    // startGame res = new startGame();
    // List<Games> games = gameRepo.findByGameId(Long.parseLong(gameId));

    // if (games != null) {

    // Games game = games.getFirst();

    // res.setBlack_id(game.getBlackId().toString());
    // res.setWhite_id(game.getWhiteId().toString());
    // res.setGame_type("");
    // Optional<Users> = userRepo.getUsersByUserId(game.getWhiteId());

    // // I stop here !!!!!!!!!!!!!!
    // // if (principal.getName() == )

    // }
    // return res;
    // }

    @MessageMapping("/game")
    public Moves handlerGame(Moves msg, Principal principal) {
        // /app/game/wej22323 where the user send data
        // /topic/game/wej22323 where the user reseve data
        // System.out.println(msg);
        // message.convertAndSend("/topic/game", msg);
        // I don't need to use message.convertAndSend if I have the same endpoint in
        // /app and /topic
        // the STOMP automaticaly do that for me if I return some value.
        // System.out.println("data send it to /topic/game => " + msg.getGameID() + " "
        // + msg.getMoveFrom() + " => " + msg.getMoveTo());
        // System.out.println("from player Colore => " + msg.getPlayerColor());
        // System.out.println(principal);
        // System.out.println(principal.getName());
        return msg;
    }

    // @MessageMapping("/chat/{chatId}")
    // public void chatHandler(Chat msg, @DestinationVariable String charId) {

    // }

    @MessageMapping("/{gameId}/chat")
    public void gameChat(Map<String, String> msg, @DestinationVariable String gameId, Principal principal) {
        String username = principal.getName();


        String GameKey = "Games:rapid:" + gameId;
        String MoveKey = "Moves:rapid:" + gameId;
        String MoveHistoryKey = MoveKey + ":SAN";
        if (!redis.hasKey(GameKey) || !redis.hasKey(MoveKey) || !redis.hasKey(MoveHistoryKey))
            return ;

        DateTimeFormatter format = DateTimeFormatter.ofPattern("HH:mm");
        ProfanityFilter filter = new ProfanityFilter();

        Map<String, String> data = new HashMap<>();

        if (redis.opsForValue().get("Users:report:" + username) != null) {
            Long numWorning = Long.parseLong(redis.opsForValue().get("Users:report:" + username));
            if (numWorning + 1 >= 3) {
                data.put("status", "BANNED");
                data.put("message", "You have been bannd for sending message in this game");
                message.convertAndSendToUser(username, "/topic/game/" + gameId + "/status", data);

                // banned the user in database here !!!!!!!!!!!!

                return;
            }
        }

        if (filter.test("en", msg.get("message"))) {
            if (redis.opsForValue().get("Users:report:" + username) != null) {
                Long numWorning = Long.parseLong(redis.opsForValue().get("Users:report:" + username));
                redis.opsForValue().set("Users:report:" + username, String.valueOf(numWorning + 1));
                if (numWorning + 1 >= 3) {
                    data.put("status", "BANNED");
                    data.put("message", "You have been bannd for sending message in this game");
                    message.convertAndSendToUser(username, "/topic/game/" + gameId + "/status", data);
                    return;
                }
            } else {
                redis.opsForValue().set("Users:report:" + username, String.valueOf(1));
            }
            data.put("status", "BLOCK");
            data.put("message", "Your message containe a bad word !, pls fix you mouth");
            message.convertAndSendToUser(username, "/topic/game/" + gameId + "/status", data);
            return;
        }

        Chat chat = new Chat();

        chat.setMessage(msg.get("message"));
        chat.setRoomId(Long.parseLong(gameId));
        chat.setSenderId(userRepo.findFirstByUsername(username).getUserId());
        chat.setType("game");
        chatRepo.save(chat);

        data.put("username", username);
        data.put("message", msg.get("message"));
        data.put("time", LocalDateTime.now().format(format).toString());
        message.convertAndSend("/topic/" + gameId + "/chat", data);
        return;
    }

    @MessageMapping("/matchmaking/join")
    public void join(Principal principal) {
        String username = principal.getName();

        // System.out.println(username);

        Player player = playerRepo.findByPlayerId(
                userRepo.findFirstByUsername(username).getUserId()).orElseThrow();

        // check if the player is in game before add it to queue!!!!!

        Optional<Users> allUsers = userRepo.getUsersByUsername(username);
        if (allUsers != null && !allUsers.isEmpty()) {
            Users currentUser = allUsers.get();
            List<Games> isBlack = gameRepo.findByBlackIdAndStatus(currentUser.getUserId(), "PLAYING");
            List<Games> isWhite = gameRepo.findByWhiteIdAndStatus(currentUser.getUserId(), "PLAYING");
            if (isBlack != null && !isBlack.isEmpty()) {
                Games black = isBlack.get(0);
                Map<String, String> response = new HashMap<>();
                response.put("status", "FOUND");
                response.put("message", "A PLAYER WAS FOUND");
                response.put("id", black.getGameId().toString());
                message.convertAndSendToUser(username, "/queue/matchmaking", response);
                return;
            }
            if (isWhite != null && !isWhite.isEmpty()) {
                Games white = isWhite.get(0);
                Map<String, String> response = new HashMap<>();
                response.put("status", "FOUND");
                response.put("message", "A PLAYER WAS FOUND");
                response.put("id", white.getGameId().toString());
                message.convertAndSendToUser(username, "/queue/matchmaking", response);
                return;
            }
        }

        int playerElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(player.getPlayerId(), "rapid").get().getRatingValue();

        redis.opsForZSet().add("Matchmaking:rapid", player.getPlayerId().toString(), playerElo);
        redis.opsForHash().put("Matchmaking:rapid:Time", player.getPlayerId().toString(), Instant.now().toString());
        Map<String, String> response = new HashMap<>();
        response.put("status", "SEARCHING");
        response.put("messgae", "WAITING FOR PLAYERS.....");
        message.convertAndSendToUser(username, "/queue/matchmaking", response);

        // Games game = matchServ.joinAndMatch(player, "rapid");
    }

    @MessageMapping("/matchmaking/cancel")
    public void cancel(Principal principal) {
        String username = principal.getName();

        Player player = playerRepo.findByPlayerId(userRepo.findFirstByUsername(username).getUserId()).orElseThrow();

        if (redis.opsForZSet().remove("Matchmaking:rapid", player.getPlayerId().toString()) == 1) {
            redis.opsForHash().delete("Matchmaking:rapid:Time", player.getPlayerId().toString());

            Map<String, String> response = new HashMap<>();
            response.put("status", "CANCEL");
            response.put("messgae", "CANCELED");
            message.convertAndSendToUser(username, "/queue/matchmaking", response);
        }

    }

    @MessageMapping("/game/{gameId}/end")
    public void endGame(Principal principal) {
        String username = principal.getName();
    }

}
