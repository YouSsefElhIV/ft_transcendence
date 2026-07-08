package com.ft_chess.ft_trans.DTO;

public class GameDto {
    private String id;

    
    public GameDto() {
    }

    public GameDto(String id) {
        this.id = id;
    }

    public String getId() {
        return this.id;
    }

    public void setId(String id) {
        this.id = id;
    }
}

