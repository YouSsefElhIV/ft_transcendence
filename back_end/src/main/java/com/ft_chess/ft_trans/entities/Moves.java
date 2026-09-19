package com.ft_chess.ft_trans.entities;

import java.time.LocalDateTime;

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
@Table(name="moves")
public class Moves {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name="move_id")
    private Long moveId;

    @Column(name="game_id")
    private Long gameId;

    @Column(name="move_number")
    private Long moveNumber;

    @Column(name="time_stamp")
    private LocalDateTime timeStamp;
    
    @Column(name="move_value")
    private String moveValue;

    @Column(name="move_from")
    private String moveFrom;

    @Column(name="move_to")
    private String moveTo;

    @Column(name="player_id")
    private Long playerId;

    @Column(name="white_time")
    private Long whiteTime;

    @Column(name="black_time")
    private Long blackTime;

    @Column(name="white_capture")
    private String[] WhiteCapture;

    @Column(name="black_capture")
    private String[] BlackCapture;

    @Column(name="fen")
    private String fen;

    @Column(name="san")
    private String san;

    @Column(name="uci")
    private String uci;
}
