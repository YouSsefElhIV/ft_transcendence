package com.ft_chess.ft_trans.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.AccountStatus;

public interface AccountStatusRepo extends JpaRepository<AccountStatus, Long>{

    Optional<AccountStatus> getAccountStatusByAccountId(Long id);
    
}