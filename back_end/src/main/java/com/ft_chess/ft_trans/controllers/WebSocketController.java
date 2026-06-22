package com.ft_chess.ft_trans.controllers;

import java.security.Principal;
import java.util.Optional;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;

import com.ft_chess.ft_trans.DTO.Chat;
import com.ft_chess.ft_trans.DTO.Moves;
import com.ft_chess.ft_trans.repositories.MatchmakingRepo;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.services.MatchmakingService;
import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Matchmaking;
import com.ft_chess.ft_trans.entities.Player;

@Controller
public class WebSocketController {

    private final SimpMessagingTemplate message;
    private final PlayerRepo playerRepo;
    private final UserRepo userRepo;
    private final MatchmakingRepo match;
    private final MatchmakingService matchServ;

    // @Autowired
    public WebSocketController(SimpMessagingTemplate msg, PlayerRepo playerRepo, UserRepo userRepo,
            MatchmakingRepo match, MatchmakingService matchS) {
        this.message = msg;
        this.playerRepo = playerRepo;
        this.userRepo = userRepo;
        this.match = match;
        this.matchServ = matchS;
    }

    @MessageMapping("/game")
    public void handlerGame(Moves msg, Principal principal) {
        System.out.println(msg);
        message.convertAndSend("/topic/game", msg);
        System.out.println("data send it to /topic/game => " + msg.getGameID() + " " + msg.getMoveFrom() + " => " + msg.getMoveTo());
        System.out.println("from player Colore => " + msg.getPlayerColor());
        System.out.println(principal);
        System.out.println(principal.getName());
    }
    
    @MessageMapping("/chat/{chatId}")
    public void chatHandler(Chat msg) {


    }

    @MessageMapping("/matchmaking/join")
    @Transactional
    public void join(Principal principal) {
        // String username = principal.getName();

        // Player player = playerRepo.findByPlayerId(userRepo.findFirstByUsername(username).getUserId()).orElseThrow();


        // Optional<Matchmaking> exist = match.findByPlayer(player);
        // if (exist.isPresent()) {
        //     Matchmaking m = exist.get();
        //     if (m.getStatus().equals("WAITING")) {
        //         message.convertAndSendToUser(username, "/queue/matchmaking", "WAITING...");
        //         return ;
        //     }
        // }
        // Games game = matchServ.search(player, "rapid");
        // if (game == null) {
        //     message.convertAndSendToUser(username, "/queue/matchmaking", "SEARCHING....");
        //     return ;
        // }
        // message.convertAndSend("/topic/game/" + game.getUId(), game);
        String username = principal.getName();

        Player player =
            playerRepo.findByPlayerId(
                userRepo.findFirstByUsername(username).getUserId()
            ).orElseThrow();

        Games game = matchServ.joinAndMatch(player, "rapid");

        if (game == null) {
            message.convertAndSendToUser(
                username,
                "/queue/matchmaking",
                "WAITING"
            );
            return;
        }

        message.convertAndSend(
            "/topic/game/" + game.getUId(),
            game
        );
    }
}
