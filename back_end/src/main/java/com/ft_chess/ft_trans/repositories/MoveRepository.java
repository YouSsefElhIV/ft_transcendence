package com.ft_chess.ft_trans.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.Moves;
import java.util.List;


public interface MoveRepository extends JpaRepository<Moves, Integer> {

    List<Moves> findByGameId(Long gameId);
}
