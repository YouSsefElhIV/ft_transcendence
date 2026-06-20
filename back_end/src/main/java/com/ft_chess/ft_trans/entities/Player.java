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

    public Long getPlayerId() {
        return this.playerId;
    }

    public void setPlayerId(Long playerId) {
        this.playerId = playerId;
    }

    public Date getUsernameLastUpdate() {
        return this.usernameLastUpdate;
    }

    public void setUsernameLastUpdate(Date usernameLastUpdate) {
        this.usernameLastUpdate = usernameLastUpdate;
    }

    public Date getJoiningDate() {
        return this.joiningDate;
    }

    public void setJoiningDate(Date joiningDate) {
        this.joiningDate = joiningDate;
    }

    public boolean isInGame() {
        return this.inGame;
    }

    public boolean getInGame() {
        return this.inGame;
    }

    public void setInGame(boolean inGame) {
        this.inGame = inGame;
    }

    // public boolean isToPlaye() {
    //     return this.toPlaye;
    // }

    // public boolean getToPlaye() {
    //     return this.toPlaye;
    // }

    // public void setToPlaye(boolean toPlaye) {
    //     this.toPlaye = toPlaye;
    // }
    private boolean inGame;

    // @Column(name="to_playe")
    // private boolean toPlaye;
}
