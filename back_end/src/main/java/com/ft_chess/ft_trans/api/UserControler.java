package com.ft_chess.ft_trans.api;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.Player;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.api.MatchMakingService;
import com.ft_chess.ft_trans.api.dto.MatchmakingRequest;
import com.ft_chess.ft_trans.api.repo.UserApiRepo;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.EloRepo;


// import lombok.AllArgsConstructor;

@RestController
// @AllArgsConstructor
@RequestMapping("/api/v1/users")
public class UserControler {

    private final PlayerRepo playerRepo;
    private final MatchMakingService match;
    private final UserApiRepo userRepo;
    private final EloRepo eloRepo;


    public UserControler(PlayerRepo playerRepository, MatchMakingService match,
            UserApiRepo userRepo, EloRepo eloRepo
    ) {
        this.playerRepo = playerRepository;
        this.match = match;
        this.userRepo = userRepo;
        this.eloRepo = eloRepo;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Object> getUser(@PathVariable Long id) {
        var user = playerRepo.findById(id).orElse(null);
        if (user == null)
            return ResponseEntity.notFound().build();
        return ResponseEntity.ok(user);
    }


    // @PostMapping("/matchmaking")
    // public ResponseEntity<Player> getBestPlayer(@RequestBody MatchmakingRequest request) {

    //     System.out.println("User Id => " + request.getId());
    //     return match.findMatch(request.getId(), request.getElo())
    //     .map(ResponseEntity::ok)
    //     .orElseGet(() -> ResponseEntity.notFound().build());
    // }

    @GetMapping("/matchmaking")
    public ResponseEntity<?> getBestPlayer() {

        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        // Users user = userRepo.findByUserName(username);
        Users user = userRepo.findFirstByUsername(username);

        System.out.println("User Id => " + user.getUserId());
        System.out.println("UserName => " + user.getUsername());

        Player player = playerRepo.findByPlayerId(user.getUserId()).get();
        player.setToPlaye(true);
        playerRepo.save(player);

        String Rtype = "rapid";
        // Elo player = eloRepo.findByKeyPlayerId(user.getUserId());
        Elo bestplayer = eloRepo.findByKeyPlayerIdAndKeyRatingType(user.getUserId(), Rtype)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No user available"));

        // eloRepo.

        Optional<Player> bestMatch = match.findMatch(user.getUserId(), bestplayer.getRatingValue(), Rtype);
        if (bestMatch.isEmpty())
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("No user available");
        else
            return ResponseEntity.ok(bestMatch.get());

        // return match.findMatch(user.getUserId(), player.getRatingValue(), Rtype)
        // .map(ResponseEntity::ok)
        // .orElseGet(() -> );
    }
    

}