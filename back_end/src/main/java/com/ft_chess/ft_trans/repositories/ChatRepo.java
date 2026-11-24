package com.ft_chess.ft_trans.repositories;

// import org.springframework.boot.autoconfigure.data.web.SpringDataWebProperties.Pageable;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.ft_chess.ft_trans.entities.Chat;

import java.util.List;
import java.util.Optional;

public interface ChatRepo extends JpaRepository<Chat, Long> {

  @Query("""
      SELECT c FROM Chat c
       WHERE c.roomId = :roomId
       AND c.type = :type
       ORDER BY c.time DESC
      """)
  Page<Chat> findByRoomIdAndType(@Param("roomId") Long roomId, @Param("type") String type, PageRequest pagination);

  @Query("""
    SELECT c FROM Chat c
    WHERE c.roomId = :roomId
    AND (c.type = 'game' OR c.type = 'spectators')
    ORDER BY c.time
  """)

  Page<Chat> findByRoomIdForGame(@Param("roomId") Long roomId, PageRequest pagination);

  Page<Chat> findByRoomId(Long roomId, PageRequest pagination);

  @Query("""
      SELECT c FROM Chat c
       WHERE c.roomId = :roomId
         AND (c.senderId = :userId OR c.receiverId = :userId)
         AND c.type = :type
       ORDER BY c.time DESC
      """)
  Page<Chat> findPrivateChatsForUser(
      @Param("roomId") Long roomId,
      @Param("userId") Long userId,
      @Param("type") String type, PageRequest page);

  Optional<Chat> findFirstByRoomIdAndTypeOrderByTimeDesc(Long roomId, String type);

  Optional<Chat> findFirstByRoomIdAndTypeOrderByTime(Long roomId, String type);

  Chat findFirstByRoomId(Long roomId);

}
