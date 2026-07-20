package com.ft_chess.ft_trans.DTO;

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



    public startGame() {
    }

    

    public startGame(String id, String white_id, String black_id, String game_type, String time, String status, String you, String Wimage, String Wusername, String Welo, String Bimage, String Busername, String Belo, String fen, String from, String to, String Btime, String Wtime, String[] whiteCapture, String[] blackCapture, String winner, MovesHistory[] moves, String username) {
        this.id = id;
        this.white_id = white_id;
        this.black_id = black_id;
        this.game_type = game_type;
        this.time = time;
        this.status = status;
        this.you = you;
        this.Wimage = Wimage;
        this.Wusername = Wusername;
        this.Welo = Welo;
        this.Bimage = Bimage;
        this.Busername = Busername;
        this.Belo = Belo;
        this.fen = fen;
        this.from = from;
        this.to = to;
        this.Btime = Btime;
        this.Wtime = Wtime;
        this.whiteCapture = whiteCapture;
        this.blackCapture = blackCapture;
        this.winner = winner;
        this.moves = moves;
        this.username = username;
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


}

