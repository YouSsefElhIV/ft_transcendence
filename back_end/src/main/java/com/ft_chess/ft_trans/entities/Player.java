package com.ft_chess.ft_trans.entities;

import java.sql.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name="player")
public class Player {
    @Id
    @Column(name="player_id")
    private Long playerId;

    @Column(name="username_last_update")
    private Date usernameLastUpdate;
 
    @Column(name="joining_date")
    private Date joiningDate;

    @Column(name="in_game")
    private boolean inGame;

    @Column(name="to_playe")
    private boolean toPlaye;


}
