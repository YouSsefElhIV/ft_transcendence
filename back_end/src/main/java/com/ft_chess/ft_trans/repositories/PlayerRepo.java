package com.ft_chess.ft_trans.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.ft_chess.ft_trans.entities.Player;

public interface PlayerRepo extends JpaRepository<Player, Long>{
    Optional<Player> findByPlayerId(Long playerId);

    // @Query("SELECT u FROM Player u WHERE u.playerId = :id AND u.toPlaye != false AND u.inGame = false")
    // List<Player> findAvailablePlayer(Long id);
}