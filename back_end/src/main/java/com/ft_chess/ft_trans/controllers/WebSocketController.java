package com.ft_chess.ft_trans.controllers;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;

import com.ft_chess.ft_trans.DTO.Chat;
import com.ft_chess.ft_trans.DTO.MovesData;
import com.ft_chess.ft_trans.DTO.startGame;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.MoveRepository;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.services.MatchmakingService;
import com.ft_chess.ft_trans.services.chessRules;
import com.github.bhlangonijr.chesslib.Side;
import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Player;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.entities.Moves;

@Controller
public class WebSocketController {

    private final SimpMessagingTemplate message;
    private final PlayerRepo playerRepo;
    private final UserRepo userRepo;
    private final MatchmakingService matchServ;
    private final GameRepo gameRepo;
    private final StringRedisTemplate   redis;
    private final EloRepo eloRepo;
    private final chessRules chess;
    private final MoveRepository moveRepo;

    // @Autowired
    public WebSocketController(SimpMessagingTemplate msg, PlayerRepo playerRepo, UserRepo userRepo,
                MatchmakingService matchS, GameRepo game, StringRedisTemplate redis,
            EloRepo elo, chessRules chess, MoveRepository move) {
        this.message = msg;
        this.playerRepo = playerRepo;
        this.userRepo = userRepo;
        this.matchServ = matchS;
        this.gameRepo = game;
        this.redis = redis;
        this.eloRepo = elo;
        this.chess = chess;
        this.moveRepo = move;
    }

    @MessageMapping("/game/{gameId}/move")
    public void handlerGame(MovesData msg, Principal principal, @DestinationVariable String gameId) {



        if (chess.checkMove(msg.getMoveTo(), msg.getMoveFrom(), msg.getOldfen())) {

            Side turn = chess.getSideMove(msg.getOldfen());

            List<Games> allGames = gameRepo.findByGameId(Long.parseLong(msg.getGameId()));

            if (allGames != null) {
                Games game = allGames.get(0);
                Optional<Users> userBs = userRepo.findById(game.getBlackId());
                Optional<Users> userWs = userRepo.findById(game.getWhiteId());

                if (userBs != null && userWs != null) {
                    Users userB = userBs.get();
                    Users userW = userWs.get();

                    if (turn == Side.WHITE) {
                        if (!userW.getUsername().equals(principal.getName())) {
                            throw new IllegalStateException("Wait for opponent");
                        }
                    }
                    else {
                        if (!userB.getUsername().equals(principal.getName())) {
                            throw new IllegalStateException("Wait for opponent");
                        }
                    }
                }


            }

            
            Moves dataMove = new Moves();

            List<Moves> lastMoves = moveRepo.findByGameId(Long.parseLong(gameId));
            long btime = 60;
            long wtime = 60;
            if (lastMoves != null && !lastMoves.isEmpty()) {
                Moves lastMove = lastMoves.get(lastMoves.size() - 1);

                btime = lastMove.getBlackTime();
                wtime = lastMove.getWhiteTime();

                if (turn == Side.WHITE)
                    wtime -= 1;
                else
                    btime -= 1;

            }
            dataMove.setBlackTime(btime);
            dataMove.setWhiteTime(wtime);
            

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

            if (chess.isCheckMate(msg.getNewfen())) {
                List<Games> getGames = gameRepo.findByGameId(Long.parseLong(gameId));
                if (getGames != null && !getGames.isEmpty()) {
                    Games currentGame = getGames.get(0);
                    // currentGame.setResult();
                    if (turn == Side.WHITE) {
                        currentGame.setResult("white win");
                    }
                    else {
                        currentGame.setResult("black win");
                    }
                    currentGame.setStatus("FINISHED");
                    gameRepo.save(currentGame);
                }
            }
            if (chess.isStaleMate(msg.getNewfen())) {
                List<Games> getGames = gameRepo.findByGameId(Long.parseLong(gameId));
                if (getGames != null && !getGames.isEmpty()) {
                    Games currentGame = getGames.get(0);
                    currentGame.setResult("stalemate");
                    currentGame.setStatus("FINISHED");
                    gameRepo.save(currentGame);
                }
            }
            if (chess.isDraw(msg.getNewfen())) {
                List<Games> getGames = gameRepo.findByGameId(Long.parseLong(gameId));
                if (getGames != null && !getGames.isEmpty()) {
                    Games currentGame = getGames.get(0);
                    currentGame.setResult("draw");
                    currentGame.setStatus("FINISHED");
                    gameRepo.save(currentGame);
                }
            }

            message.convertAndSend("/topic/game/" + gameId + "/move", msg);
            return ;
        
        }
        Map<String, String> response = new HashMap<>();
        response.put("status", "Not acceptable");
        response.put("massage", "Invalid Move");
        message.convertAndSendToUser(principal.getName(), "/topic/game/" + gameId + "/move", response);
    }


    // @MessageMapping("/game/{gameId}/start")
    // public startGame GameStart(Principal principal, @DestinationVariable String gameId) {
    //     // /app/game/wej22323 where the user send data
    //     // /topic/game/wej22323 where the user reseve data
    //     // System.out.println(msg);
    //     // message.convertAndSend("/topic/game", msg);
    //     // I don't need to use message.convertAndSend if I have the same endpoint in /app and /topic
    //     // the STOMP automaticaly do that for me if I return some value.
    //     System.out.println(principal);
    //     System.out.println(principal.getName());
    //     startGame res = new startGame();
    //     List<Games> games = gameRepo.findByGameId(Long.parseLong(gameId));

    //     if (games != null) {

    //         Games game = games.getFirst();

    //         res.setBlack_id(game.getBlackId().toString());
    //         res.setWhite_id(game.getWhiteId().toString());
    //         res.setGame_type("");
    //         Optional<Users> = userRepo.getUsersByUserId(game.getWhiteId());

    //         // I stop here !!!!!!!!!!!!!!
    //         // if (principal.getName() == )

    //     }
    //     return res;
    // }


    @MessageMapping("/game")
    public Moves handlerGame(Moves msg, Principal principal) {
        // /app/game/wej22323 where the user send data
        // /topic/game/wej22323 where the user reseve data
        // System.out.println(msg);
        // message.convertAndSend("/topic/game", msg);
        // I don't need to use message.convertAndSend if I have the same endpoint in /app and /topic
        // the STOMP automaticaly do that for me if I return some value.
        // System.out.println("data send it to /topic/game => " + msg.getGameID() + " " + msg.getMoveFrom() + " => " + msg.getMoveTo());
        // System.out.println("from player Colore => " + msg.getPlayerColor());
        // System.out.println(principal);
        // System.out.println(principal.getName());
        return msg;
    }
    
    @MessageMapping("/chat/{chatId}")
    public void chatHandler(Chat msg, @DestinationVariable String charId) {


    }

    @MessageMapping("/matchmaking/join")
    public void join(Principal principal) {
        String username = principal.getName();

        // System.out.println(username);

        Player player = playerRepo.findByPlayerId(
                userRepo.findFirstByUsername(username).getUserId()
            ).orElseThrow();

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
                return ;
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

            Map<String, String> response = new HashMap<>();
            response.put("status", "CANCEL");
            response.put("messgae", "CANCELED");
            message.convertAndSendToUser(username, "/queue/matchmaking", response);
        }
    }
}
