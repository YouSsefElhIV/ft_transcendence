package com.ft_chess.ft_trans.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import com.ft_chess.ft_trans.entities.Matchmaking;
import com.ft_chess.ft_trans.entities.Player;

import jakarta.persistence.LockModeType;

import java.util.Optional;

public interface MatchmakingRepo extends JpaRepository<Matchmaking, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT m FROM Matchmaking m WHERE m.player = :player")
    Optional<Matchmaking> findLockedByPlayer(Player player);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT m FROM Matchmaking m
        WHERE m.status='WAITING'
        AND m.gameType=:type
        AND m.player.playerId <> :playerId ORDER BY ABS(m.elo - :elo) LIMIT 1""")

    Optional<Matchmaking> findOpponent(Long playerId, int elo, String type);

    Optional<Matchmaking> findByPlayer(Player player);

    
}
