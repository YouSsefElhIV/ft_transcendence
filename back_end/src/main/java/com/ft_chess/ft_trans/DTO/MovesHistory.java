package com.ft_chess.ft_trans.DTO;

public class MovesHistory {
    private String san;
    private String fen;
    private String btime;
    private String wtime;



    public MovesHistory() {
    }


    public MovesHistory(String san, String fen, String btime, String wtime) {
        this.san = san;
        this.fen = fen;
        this.btime = btime;
        this.wtime = wtime;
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
    

}

