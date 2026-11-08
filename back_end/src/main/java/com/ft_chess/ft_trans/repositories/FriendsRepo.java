package com.ft_chess.ft_trans.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.Friends;

public interface FriendsRepo extends JpaRepository<Friends, Long> {
    Optional<Friends> findBySenderIdAndRecieverId(Long senderId, Long recieverId);
    Optional<Friends> findBySenderIdAndRecieverIdAndStatus(Long senderId, Long recieverId, String status);
}
