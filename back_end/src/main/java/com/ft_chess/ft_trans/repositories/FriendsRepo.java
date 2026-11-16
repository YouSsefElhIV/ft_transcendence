package com.ft_chess.ft_trans.repositories;

import java.util.List;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Query;

import com.ft_chess.ft_trans.entities.Friends;

import io.lettuce.core.dynamic.annotation.Param;

import io.lettuce.core.dynamic.annotation.Param;

public interface FriendsRepo extends JpaRepository<Friends, Long> {
  Optional<Friends> findBySenderIdAndRecieverId(Long senderId, Long recieverId);

  Optional<Friends> findBySenderIdAndRecieverIdAndStatus(Long senderId, Long recieverId, String status);

  @Query("""
      SELECT f FROM Friends f
      WHERE (f.senderId = :id OR f.recieverId = :id)
        AND f.status != 'pending'
      ORDER BY f.updateAt DESC
      """)
  Page<Friends> findAllFriendsForUser(
      @Param("id") Long id, Pageable page);

  // Friends findFirstById(Long id);

  @Query("""
        SELECT f FROM Friends f WHERE (f.senderId = :id OR f.recieverId = :id) AND f.status = :status
      """)
  Optional<Friends> findBySenderIdOrRecieverIdAndStatus(@Param("id") Long userid, @Param("status") String status);

  @Query("""
            SELECT f FROM Friends f
            WHERE ((f.senderId = :friendA AND f.recieverId = :friendB)
            OR (f.senderId = :friendB AND f.recieverId = :friendA))
            AND f.status = :status
          """)

        Optional<Friends> findFriendsBySenderIdAndRecieverId(@Param("friendA") Long userA, @Param("friendB") Long userB, @Param("status") String status);
}
