package com.ft_chess.ft_trans.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.ft_chess.ft_trans.entities.GameSettings;

import io.lettuce.core.dynamic.annotation.Param;

public interface GameSettingsRepo extends JpaRepository<GameSettings, Long> {

    @Query("""
        SELECT g FROM GameSettings g WHERE g.playerId = :playerId
        """)
    Optional<GameSettings> findByPlayerId(@Param("playerId") Long playerId);
}
