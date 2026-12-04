package com.ft_chess.ft_trans.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.web.bind.annotation.PatchMapping;

import com.ft_chess.ft_trans.entities.Games;

public interface GameRepo extends JpaRepository<Games, Long> {

    Optional<Games> findByGameId(long gameId);

    List<Games> findByBlackId(Long blackId);

    List<Games> findByWhiteId(Long whiteId);

    List<Games> findByStatus(String status);

    List<Games> findByBlackIdAndStatus(Long blackId, String status);

    List<Games> findByWhiteIdAndStatus(Long whiteId, String status);

    Optional<Games> findByGameIdAndStatus(Long gameId, String status);

    List<Games> findAllByStatus(String status);

    @Query("""
                SELECT g FROM Games g
                WHERE g.status IN ('WAITING', 'PLAYING')
                AND (g.blackId = :playerId OR g.whiteId = :playerId)
            """)
    List<Games> findAllPlayingGameByPlayerId(@Param("playerId") Long playerId);


    @Modifying 
    @Query("DELETE FROM Games g WHERE g.gameId = :gameId")
    int deleteByGameId(@Param("gameId") Long gameId);


    @Query("""
        SELECT g FROM Games g
        WHERE g.gameType = :type AND g.gameId = :id
    """)
    Optional<Games> findByGameIdAndType(@Param("id") Long id, @Param("type") String type);


    @Query("""
        SELECT g FROM Games g
        WHERE g.status IN ('PLAYING', 'WAITING')
    """)

    List<Games> findAllNotFinshGames();
}
