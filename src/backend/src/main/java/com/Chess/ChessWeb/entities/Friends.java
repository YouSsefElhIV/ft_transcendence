package com.Chess.ChessWeb.entities;
import jakarta.persistence.*;
import lombok.Data;


@Data
@Entity
@Table (name = "friends")
public class Friends{
    
    @EmbeddedId
    private PlayerId player_id;
    private String status;
}