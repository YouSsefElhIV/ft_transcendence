package com.ft_chess.ft_trans.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.Games;

public interface GameRepo extends JpaRepository<Games, Long> {
    
}
