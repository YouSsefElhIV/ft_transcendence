package com.ft_chess.ft_trans.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.Player;

public interface PlayerRepo extends JpaRepository<Player, Long>{
    Optional<Player> findByPlayerId(Long playerId);
}