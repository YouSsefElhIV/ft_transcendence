package com.ft_chess.ft_trans.api.repo;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.ft_chess.ft_trans.entities.Users;

public interface UserApiRepo extends JpaRepository<Users, Long> {
    
    // @Query("SELECT u FROM Users u WHERE u.username = :username")
    // Users findByUserName(@Param("username") String username);
    Users findFirstByUsername(String username);
}
