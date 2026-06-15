package com.ft_chess.ft_trans.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.EloPrivateKey;

public interface EloRepo extends JpaRepository<Elo, EloPrivateKey>{
    Optional<Elo> findByKeyPlayerIdAndKeyRatingType(Long playerId, String ratingType);
    List<Elo> findByKeyPlayerId(Long playerId);
}
