package com.ft_chess.ft_trans.repositories;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import com.ft_chess.ft_trans.entities.Chat;
import java.util.List;


public interface ChatRepo extends JpaRepository<Chat, Long> {

    Page<Chat> findByRoomIdAndType(Long roomId, String type, PageRequest pagination);
    Page<Chat> findByRoomId(Long roomId, PageRequest pagination);
}
