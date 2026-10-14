package com.ft_chess.ft_trans.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor 
@NoArgsConstructor 
@Getter 
@Setter 
public class MovesData {
    private String moveId;
    private String gameId;
    private String moveNumber;
    private String timeStamp;
    private String moveValue;
    private String moveFrom;
    private String moveTo;
    private String playerId;
    private String whiteTime;
    private String blackTime;
    private String whiteCapture;
    private String BlackCapture;
    private String oldfen;
    private String newfen;
    private String san;
    private String uci;
    private MovesHistory moves;
    private String promotion;

    private String effect; // effect for the move effect and sound ['capture', 'castle', 'promotion', 'move']
    private boolean isGameOver; // true if game is over
    private String turn;

   

}
