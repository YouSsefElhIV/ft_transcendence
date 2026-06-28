package com.ft_chess.ft_trans.DTO;

public class Moves {
    private String gameID;
    private String moveTo;
    private String moveFrom;
    private String playerColor;

    public Moves() {}

    public Moves(String id, String to, String from, String pc) {
        this.gameID = id;
        this.moveTo = to;
        this.moveFrom = from;
        this.playerColor = pc;
    }

    public String getGameID() { return gameID;}
    public String getMoveTo() { return moveTo;}
    public String getMoveFrom() { return moveFrom;}
    public String getPlayerColor() { return playerColor;}
}
