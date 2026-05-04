package com.Chess.ChessWeb.entities;
import java.io.Serializable;

import jakarta.persistence.Embeddable;
import lombok.Data;

@Data
@Embeddable
public class PlayerId implements Serializable{
    private int player1_id; 
    private int player2_id;
    
    public PlayerId(){}
    public PlayerId(int player1_id, int player2_id){
        this.player1_id = player1_id;
        this.player2_id = player2_id;
    }

}