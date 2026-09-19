package com.ft_chess.ft_trans.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.Users;



public interface UserRepo extends JpaRepository<Users, Long>{

    Optional<Users> getUsersByUsername(String username);

    boolean existsByEmail(String email);

    boolean existsByUsername(String username);

    Optional<Users> getUsersByUserId(Long userId);

    Users findFirstByUsername(String username);

    Users findFirstByUserId(Long userId);

    Optional<Users> getUsersByEmail(String email);
    
}
