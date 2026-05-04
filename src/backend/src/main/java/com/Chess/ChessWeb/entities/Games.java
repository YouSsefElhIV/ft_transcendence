package com.Chess.ChessWeb.entities;
import jakarta.persistence.*;
import lombok.Data;


@Data
@Entity
@Table (name = "games")
public class Games{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int game_id;
    private int white_id;
    private int black_id;
    private String game_type;
    // private Date game_date; ?? is the data type correct?
    private String result;
}