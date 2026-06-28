package com.Chess.ChessWeb.entities;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table (name = "moves")
public class Moves{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int move_id;
    private int game_id;
    private int move_number;
    // private Date move_date; ?? is the data type correct?
    private String move;
}