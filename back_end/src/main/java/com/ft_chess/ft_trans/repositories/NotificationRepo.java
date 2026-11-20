package com.ft_chess.ft_trans.repositories;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.ft_chess.ft_trans.entities.Notification;

public interface NotificationRepo extends JpaRepository<Notification, Long> {
    Page<Notification> findByPlayerIdOrderByTimeDesc(Long playerId, PageRequest page);



    @Query("""
        SELECT n FROM Notification n
        WHERE n.playerId = :playerId AND n.isRead = FALSE
    """)
    List<Notification> findAllUnReadNotificationsByPlayerId(@Param("playerId") Long playerId);
}
