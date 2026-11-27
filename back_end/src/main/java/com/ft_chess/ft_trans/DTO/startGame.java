package com.ft_chess.ft_trans.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@AllArgsConstructor
@NoArgsConstructor
public class startGame {
    private String id;
    private String white_id;
    private String black_id;
    private String game_type;
    private String time;
    private String status;
    private String you;
    private String Wimage;
    private String Wusername;
    private String Welo;
    private String Bimage;
    private String Busername;
    private String Belo;
    private String fen;
    private String from;
    private String to;
    private String Btime;
    private String Wtime;
    private String[] whiteCapture;
    private String[] blackCapture;
    private String winner;
    private MovesHistory[] moves;
    private String username;
    private String message;
    private String BeloBullet;
    private String BeloBlitz;
    private String BeloRapid;
    private String WeloBullet;
    private String WeloBlitz;
    private String WeloRapid;
    private String Wwin;
    private String Wdraw;
    private String Wlose;
    
    private String Bwin;
    private String Bdraw;
    private String Blose;
    private Long   additionTime;
    private Long   initialTime;
}
