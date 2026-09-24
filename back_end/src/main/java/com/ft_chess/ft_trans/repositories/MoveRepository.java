package com.ft_chess.ft_trans.repositories;


import com.ft_chess.ft_trans.entities.Moves;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;


public interface MoveRepository extends JpaRepository<Moves, Integer> {

    List<Moves> findByGameId(Long gameId);
}
