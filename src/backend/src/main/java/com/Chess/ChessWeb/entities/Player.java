package com.Chess.ChessWeb.entities;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table (name = "player")
public class Player{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int player_id;
    private String email;
    private String password;
    // private Date joining_date;  ?? is the data type correct?
    // private String role;   ?? should this be here or in profile?
}