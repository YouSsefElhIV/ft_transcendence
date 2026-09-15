package com.ft_chess.ft_trans.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.Moves;

public interface MoveRepository extends JpaRepository<Moves, Integer> {
}
