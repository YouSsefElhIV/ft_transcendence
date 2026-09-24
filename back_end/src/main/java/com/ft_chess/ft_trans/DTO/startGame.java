package com.ft_chess.ft_trans.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter 
@Setter 
@AllArgsConstructor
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



    public startGame() {
    }

    public String getId() {
        return this.id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getWhite_id() {
        return this.white_id;
    }

    public void setWhite_id(String white_id) {
        this.white_id = white_id;
    }

    public String getBlack_id() {
        return this.black_id;
    }

    public void setBlack_id(String black_id) {
        this.black_id = black_id;
    }

    public String getGame_type() {
        return this.game_type;
    }

    public void setGame_type(String game_type) {
        this.game_type = game_type;
    }

    public String getTime() {
        return this.time;
    }

    public void setTime(String time) {
        this.time = time;
    }

    public String getStatus() {
        return this.status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getYou() {
        return this.you;
    }

    public void setYou(String you) {
        this.you = you;
    }

    public String getWimage() {
        return this.Wimage;
    }

    public void setWimage(String Wimage) {
        this.Wimage = Wimage;
    }

    public String getWusername() {
        return this.Wusername;
    }

    public void setWusername(String Wusername) {
        this.Wusername = Wusername;
    }

    public String getWelo() {
        return this.Welo;
    }

    public void setWelo(String Welo) {
        this.Welo = Welo;
    }

    public String getBimage() {
        return this.Bimage;
    }

    public void setBimage(String Bimage) {
        this.Bimage = Bimage;
    }

    public String getBusername() {
        return this.Busername;
    }

    public void setBusername(String Busername) {
        this.Busername = Busername;
    }

    public String getBelo() {
        return this.Belo;
    }

    public void setBelo(String Belo) {
        this.Belo = Belo;
    }

    public String getFen() {
        return this.fen;
    }

    public void setFen(String fen) {
        this.fen = fen;
    }

    public String getFrom() {
        return this.from;
    }

    public void setFrom(String from) {
        this.from = from;
    }

    public String getTo() {
        return this.to;
    }

    public void setTo(String to) {
        this.to = to;
    }

    public String getBtime() {
        return this.Btime;
    }

    public void setBtime(String Btime) {
        this.Btime = Btime;
    }

    public String getWtime() {
        return this.Wtime;
    }

    public void setWtime(String Wtime) {
        this.Wtime = Wtime;
    }

    public String[] getWhiteCapture() {
        return this.whiteCapture;
    }

    public void setWhiteCapture(String[] whiteCapture) {
        this.whiteCapture = whiteCapture;
    }

    public String[] getBlackCapture() {
        return this.blackCapture;
    }

    public void setBlackCapture(String[] blackCapture) {
        this.blackCapture = blackCapture;
    }

    public String getWinner() {
        return this.winner;
    }

    public void setWinner(String winner) {
        this.winner = winner;
    }

    public MovesHistory[] getMoves() {
        return this.moves;
    }

    public void setMoves(MovesHistory[] moves) {
        this.moves = moves;
    }

    public String getUsername() {
        return this.username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getMessage() {
        return this.message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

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