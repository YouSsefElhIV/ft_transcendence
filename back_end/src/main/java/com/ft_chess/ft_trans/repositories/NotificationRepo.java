package com.ft_chess.ft_trans.repositories;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.Notification;

public interface NotificationRepo extends JpaRepository<Notification, Long> {
    Page<Notification> findByPlayerIdOrderByTimeDesc(Long playerId, PageRequest page);
}
