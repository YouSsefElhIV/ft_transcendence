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


    // black_id;
    // game_type;
    // time;
    // status;
    // you;
    // Wimage;
    // Wusername;
    // Welo;
    // Bimage;
    // Busername;
    // Belo;
    // fen;
    // from;
    // to;
    // Btime;
    // Wtime;
    // private String[] whiteCapture;
    // private String[] blackCapture;
    // private String winner;
    // private MovesHistory[] moves;
    // private String username;
    // private String message;

    public void printGame() {
        System.out.println(this.you);
        System.out.println(this.Wimage);
        System.out.println(this.Wusername);
        System.out.println(this.Welo);
        System.out.println(this.Bimage);
        System.out.println(this.Busername);
        System.out.println(this.Belo);
        System.out.println(this.fen);
        System.out.println(this.from);
        System.out.println(this.to);
        System.out.println(this.Btime);
        System.out.println(this.Wtime);
        System.out.println(this.username);
        System.out.println(this.message);
    }

}


// {id: '12', white_id: '5', black_id: '6', game_type: 'rapid', time: '2026-09-14T17:29:55.085851502', …}
// belo : "300"
// bimage : "https://png.pngtree.com/png-clipart/20250710/original/pngtree-black-chess-pawn-png-image_21303644.png"
// blackCapture
// : 
// null
// black_id
// : 
// "6"
// btime
// : 
// "600000"
// busername
// : 
// "client19"
// fen
// : 
// "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
// from
// : 
// ""
// game_type
// : 
// "rapid"
// id
// : 
// "12"
// message
// : 
// null
// moves
// : 
// null
// status
// : 
// "PLAYING"
// time
// : 
// "2026-09-14T17:29:55.085851502"
// to
// : 
// ""
// username
// : 
// "6"
// welo
// : 
// "300"
// whiteCapture
// : 
// null
// white_id
// : 
// "5"
// wimage
// : 
// "https://png.pngtree.com/png-clipart/20250710/original/pngtree-black-chess-pawn-png-image_21303644.png"
// winner
// : 
// null
// wtime
// : 
// "598848"
// wusername
// : 
// "admin"
// you
// : 
// null
// [[Prototype]]
// : 
// Object