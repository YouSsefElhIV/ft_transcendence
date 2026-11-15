package com.ft_chess.ft_trans.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.Games;

public interface GameRepo extends JpaRepository<Games, Long> {
    // Long findByWhiteId();

    Optional<Games> findByGameId(long gameId);
    List<Games> findByBlackId(Long blackId);
    List<Games> findByWhiteId(Long whiteId);
    List<Games> findByStatus(String status);
    List<Games> findByBlackIdAndStatus(Long blackId, String status);
    List<Games> findByWhiteIdAndStatus(Long whiteId, String status);
    Optional<Games> findByGameIdAndStatus(Long gameId, String status);

    List<Games> findAllByStatus(String status);
    Void deleteByGameId(Long gameId);
}
