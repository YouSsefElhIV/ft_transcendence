package com.ft_chess.ft_trans.DTO;

import java.util.List;

public class MovesHistory {
    private String san;
    private String fen;
    private String btime;
    private String wtime;
    private String from;
    private String to;
    private String[] blackCapture;
    private String[] whiteCapture;



    public MovesHistory() {
    }



    public MovesHistory(String san, String fen, String btime, String wtime, String from, String to, String[] blackCapture, String[] whiteCapture) {
        this.san = san;
        this.fen = fen;
        this.btime = btime;
        this.wtime = wtime;
        this.from = from;
        this.to = to;
        this.blackCapture = blackCapture;
        this.whiteCapture = whiteCapture;
    }
    


    public String getSan() {
        return this.san;
    }

    public void setSan(String san) {
        this.san = san;
    }

    public String getFen() {
        return this.fen;
    }

    public void setFen(String fen) {
        this.fen = fen;
    }

    public String getBtime() {
        return this.btime;
    }

    public void setBtime(String btime) {
        this.btime = btime;
    }

    public String getWtime() {
        return this.wtime;
    }

    public void setWtime(String wtime) {
        this.wtime = wtime;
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

    public String[] getBlackCapture() {
        return this.blackCapture;
    }

    public void setBlackCapture(String[] blackCapture) {
        this.blackCapture = blackCapture;
    }

    public String[] getWhiteCapture() {
        return this.whiteCapture;
    }

    public void setWhiteCapture(String[] whiteCapture) {
        this.whiteCapture = whiteCapture;
    }
    
    

}

