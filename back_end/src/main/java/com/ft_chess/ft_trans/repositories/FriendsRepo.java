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
        SELECT f FROM Friends f WHERE (f.senderId = :userid OR f.recieverId = :userid) AND f.status = :status
      """)
  Optional<Friends> findBySenderIdOrRecieverIdAndStatus(@Param("userid") Long userid, @Param("status") String status);

  @Query("""
            SELECT f FROM Friends f
            WHERE ((f.senderId = :userA AND f.recieverId = :userB)
            OR (f.senderId = :userB AND f.recieverId = :userA))
            AND f.status = :status
          """)

        Optional<Friends> findFriendsBySenderIdAndRecieverId(@Param("userA") Long userA, @Param("userB") Long userB, @Param("status") String status);
}
