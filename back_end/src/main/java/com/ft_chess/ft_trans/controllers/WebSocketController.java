package com.ft_chess.ft_trans.controllers;

import java.security.Principal;
import java.util.HashMap;
import java.util.Map;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;

import com.ft_chess.ft_trans.DTO.Chat;
import com.ft_chess.ft_trans.DTO.Moves;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.services.MatchmakingService;
import com.ft_chess.ft_trans.entities.Player;

@Controller
public class WebSocketController {

    private final SimpMessagingTemplate message;
    private final PlayerRepo playerRepo;
    private final UserRepo userRepo;
    private final MatchmakingService matchServ;
    private final GameRepo gameRepo;
    private final StringRedisTemplate   redis;
    private final EloRepo eloRepo;

    // @Autowired
    public WebSocketController(SimpMessagingTemplate msg, PlayerRepo playerRepo, UserRepo userRepo,
                MatchmakingService matchS, GameRepo game, StringRedisTemplate redis,
            EloRepo elo) {
        this.message = msg;
        this.playerRepo = playerRepo;
        this.userRepo = userRepo;
        this.matchServ = matchS;
        this.gameRepo = game;
        this.redis = redis;
        this.eloRepo = elo;
    }

    @MessageMapping("/game/{gameId}")
    public Moves handlerGame(Moves msg, Principal principal, @DestinationVariable String gameId) {
        // /app/game/wej22323 where the user send data
        // /topic/game/wej22323 where the user reseve data
        // System.out.println(msg);
        // message.convertAndSend("/topic/game", msg);
        // I don't need to use message.convertAndSend if I have the same endpoint in /app and /topic
        // the STOMP automaticaly do that for me if I return some value.
        System.out.println("data send it to /topic/game => " + msg.getGameID() + " " + msg.getMoveFrom() + " => " + msg.getMoveTo());
        System.out.println("from player Colore => " + msg.getPlayerColor());
        System.out.println(principal);
        System.out.println(principal.getName());
        return msg;
    }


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


        // String username = principal.getName();

        // Player player =
        //     playerRepo.findByPlayerId(
        //         userRepo.findFirstByUsername(username).getUserId()
        //     ).orElseThrow();

        // Games game = matchServ.joinAndMatch(player, "rapid");

        // if (game == null) {
        //     message.convertAndSendToUser(
        //         username,
        //         "/queue/matchmaking",
        //         "WAITING"
        //     );
        //     return;
        // }

        // String white = userRepo.findById(game.getWhiteId()).get().getUsername();
        // String black = userRepo.findById(game.getBlackId()).get().getUsername();
        // message.convertAndSendToUser(white, "/queue/game", game);
        // message.convertAndSendToUser(black, "/queue/game", game);
        // message.convertAndSend(
        //     "/topic/game/" + game.getUId(),
        //     game
        // );

    @MessageMapping("/matchmaking/join")
    public void join(Principal principal) {
        String username = principal.getName();

        Player player = playerRepo.findByPlayerId(
                userRepo.findFirstByUsername(username).getUserId()
            ).orElseThrow();
        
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
