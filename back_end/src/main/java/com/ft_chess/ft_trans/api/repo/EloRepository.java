package com.ft_chess.ft_trans.api.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.EloPrivateKey;
import com.ft_chess.ft_trans.entities.Player;

// public interface PlayerRepository extends JpaRepository<Player, Integer> {
// }

public interface EloRepository extends JpaRepository<Elo, EloPrivateKey> {
    
    @Query("SELECT p FROM Elo p WHERE p.ratingValue BETWEEN :minElo AND :maxElo " +
            "AND p.key.playerId <> :currentUserId AND p.key.ratingType = :ratingType")
    List<Elo> findAvailableInRange(@Param("minElo") int minElo, 
                                        @Param("maxElo") int maxElo, 
                                        @Param("currentUserId") Long currentUserId,
                                        @Param("ratingType") String ratingType);
}
