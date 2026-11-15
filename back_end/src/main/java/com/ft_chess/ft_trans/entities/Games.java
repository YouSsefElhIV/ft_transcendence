package com.ft_chess.ft_trans.entities;

import java.time.LocalDateTime;
import java.util.UUID;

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
@Table(name="games")
public class Games {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name="game_id")
    private Long gameId;

    @Column(name="white_id")
    private Long whiteId;

    @Column(name="black_id")
    private Long blackId;

    @Column(name="game_type")
    private String gameType;

    @Column(name="time_stamp", insertable = false, updatable = false)
    private LocalDateTime timeStamp;

    @Column(name="result")
    private String result;

    @Column(name = "status")
    private String status;

    @Column (name = "reason")
    private String reason;

    @Column (name = "message")
    private String message;

    @Column (name = "whiteex")
    private double whiteEx;

    @Column (name = "blackex")
    private double blackEx;

    @Column (name = "kfact")
    private int Kfact;

    @Column(name = "white_elo")
    private Double whiteElo;

    @Column(name = "black_elo")
    private Double blackElo;

    @Column(name = "initial_time")
    private Long initialTime;

    @Column(name = "increment")
    private Long increment;

    @Column(name = "white_time")
    private Long whiteTime;

    @Column (name = "black_time")
    private Long blackTime;

    // @Column(name="uuid", columnDefinition="UUID", insertable = false, updatable = false)
    // private UUID uId;
}
