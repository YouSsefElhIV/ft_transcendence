package com.ft_chess.ft_trans.DTO;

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
    private String oldfen;
    private String newfen;
    private String san;
    private String uci;



    public MovesData() {
    }

    public MovesData(String moveId, String gameId, String moveNumber, String timeStamp, String moveValue, String moveFrom, String moveTo, String playerId, String whiteTime, String blackTime, String oldfen, String newfen, String san, String uci) {
        this.moveId = moveId;
        this.gameId = gameId;
        this.moveNumber = moveNumber;
        this.timeStamp = timeStamp;
        this.moveValue = moveValue;
        this.moveFrom = moveFrom;
        this.moveTo = moveTo;
        this.playerId = playerId;
        this.whiteTime = whiteTime;
        this.blackTime = blackTime;
        this.oldfen = oldfen;
        this.newfen = newfen;
        this.san = san;
        this.uci = uci;
    }


    public String getMoveId() {
        return this.moveId;
    }

    public void setMoveId(String moveId) {
        this.moveId = moveId;
    }

    public String getGameId() {
        return this.gameId;
    }

    public void setGameId(String gameId) {
        this.gameId = gameId;
    }

    public String getMoveNumber() {
        return this.moveNumber;
    }

    public void setMoveNumber(String moveNumber) {
        this.moveNumber = moveNumber;
    }

    public String getTimeStamp() {
        return this.timeStamp;
    }

    public void setTimeStamp(String timeStamp) {
        this.timeStamp = timeStamp;
    }

    public String getMoveValue() {
        return this.moveValue;
    }

    public void setMoveValue(String moveValue) {
        this.moveValue = moveValue;
    }

    public String getMoveFrom() {
        return this.moveFrom;
    }

    public void setMoveFrom(String moveFrom) {
        this.moveFrom = moveFrom;
    }

    public String getMoveTo() {
        return this.moveTo;
    }

    public void setMoveTo(String moveTo) {
        this.moveTo = moveTo;
    }

    public String getPlayerId() {
        return this.playerId;
    }

    public void setPlayerId(String playerId) {
        this.playerId = playerId;
    }

    public String getWhiteTime() {
        return this.whiteTime;
    }

    public void setWhiteTime(String whiteTime) {
        this.whiteTime = whiteTime;
    }

    public String getBlackTime() {
        return this.blackTime;
    }

    public void setBlackTime(String blackTime) {
        this.blackTime = blackTime;
    }

    public String getOldfen() {
        return this.oldfen;
    }

    public void setOldfen(String oldfen) {
        this.oldfen = oldfen;
    }

    public String getNewfen() {
        return this.newfen;
    }

    public void setNewfen(String newfen) {
        this.newfen = newfen;
    }

    public String getSan() {
        return this.san;
    }

    public void setSan(String san) {
        this.san = san;
    }

    public String getUci() {
        return this.uci;
    }

    public void setUci(String uci) {
        this.uci = uci;
    }


}
