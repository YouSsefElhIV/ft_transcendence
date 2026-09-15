package com.ft_chess.ft_trans.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.EloPrivateKey;

public interface EloRepo extends JpaRepository<Elo, EloPrivateKey>{
    
}
