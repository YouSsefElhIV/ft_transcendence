package com.ft_chess.ft_trans.api;

import java.util.List;
import java.util.Optional;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

// import com.Chess.ChessWeb.api.repository.PlayerRepository;
// import com.Chess.ChessWeb.entities.Player;

import com.ft_chess.ft_trans.api.repo.EloRepository;
import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.Player;
import com.ft_chess.ft_trans.repositories.PlayerRepo;

@Service
public class MatchMakingService {

    @Autowired
    private EloRepository playerRepository;
    @Autowired
    private PlayerRepo    playerRepo;

    public Optional<Player> findMatch(Long currentUserId, int currentElo, String ratingType) {

        int delta = 20;

        while (delta <= 3500 && delta > 0) {

            int minElo = currentElo - delta;
            int maxElo = currentElo + delta;

            System.out.println("Searching with ratingType: " + ratingType + ", currentElo: " + currentElo);
            System.out.println("Searching for elo between : " + minElo + " and " + maxElo);

            List<Elo> candidates =
                    playerRepository.findAvailableInRange(minElo, maxElo, currentUserId, ratingType);

            if (!candidates.isEmpty()) {

                System.out.println("Candidates found user Id : " + currentUserId);
                candidates.forEach(p -> System.out.println("Player id => " + p.getKey().getPlayerId()));

                Random rundom = new Random();

                Elo pla = candidates.get(rundom.nextInt(candidates.size()));

                List<Player> playerList = playerRepo.findAvailablePlayer(pla.getKey().getPlayerId());

                if (!playerList.isEmpty())
                    return (Optional.of(playerList.get(0)));

            }

            delta += 20;
        }

        return Optional.empty();
    }
}