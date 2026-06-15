package com.ft_chess.ft_trans.api.dto;

public class MatchmakingRequest {
    private Long id;
    private int elo;

    public Long getId() {
        return id;
    }

    public void setId(Long playerId) {
        this.id = playerId;
    }

    public int getElo() {
        return elo;
    }

    public void setElo(int elo) {
        this.elo = elo;
    }
}
