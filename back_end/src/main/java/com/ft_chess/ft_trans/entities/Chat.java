package com.ft_chess.ft_trans.entities;

import java.sql.Timestamp;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity 
@Getter 
@Setter
@Table(name="chat")
public class Chat {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name="id")
    private Long id;

    @Column(name = "type")
    private String type;

    @Column (name = "room_id")
    private Long roomId;

    @Column (name = "sender_id")
    private Long senderId;

    @Column (name = "receiver_id")
    private Long receiverId;

    @CreationTimestamp
    @Column (name = "time")
    private Timestamp time;

    @Column (name = "message")
    private String message;

}
