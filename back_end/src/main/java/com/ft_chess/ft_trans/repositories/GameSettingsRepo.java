package com.ft_chess.ft_trans.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import com.ft_chess.ft_trans.entities.GameSettings;

public interface GameSettingsRepo extends JpaRepository<GameSettings, Long> {

    
}
