package com.ft_chess.ft_trans.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.EloPrivateKey;

public interface EloRepo extends JpaRepository<Elo, EloPrivateKey>{
    Optional<Elo> findByKeyPlayerIdAndKeyRatingType(Long playerId, String ratingType);
    List<Elo> findByKeyPlayerId(Long playerId);

    @Query("SELECT p FROM Elo p WHERE p.ratingValue BETWEEN :minElo AND :maxElo " +
            "AND p.key.playerId <> :currentUserId AND p.key.ratingType = :ratingType")
    List<Elo> findAvailableInRange(@Param("minElo") int minElo, 
                                        @Param("maxElo") int maxElo, 
                                        @Param("currentUserId") Long currentUserId,
                                        @Param("ratingType") String ratingType);


        @Query("SELECT e FROM Elo e ORDER BY e.ratingValue DESC")

        List<Elo> findAllOrderByRatingValue();
}
