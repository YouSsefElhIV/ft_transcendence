package com.ft_chess.ft_trans.entities;

import java.sql.Timestamp;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Entity 
@Getter 
@Setter
@Table(name = "notifications")
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column (name = "id")
    private Long id;

    @Column (name = "player_id")
    private Long playerId;

    @Column (name = "type")
    private String type;

    @Column (name="message")
    private String message;

    @CreationTimestamp
    @Column (name = "time")
    private Timestamp time;

    @Column (name = "is_read")
    private Boolean isRead;

    @Column (name = "sender")
    private String sender;
}
