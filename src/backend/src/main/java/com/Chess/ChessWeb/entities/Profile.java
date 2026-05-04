package com.Chess.ChessWeb.entities;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table (name = "profile")
public class Profile{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int profile_id;
    private String username;
    private int rapid;
    private int blitz;
    private int bullet;
    // private String role;   ?? should this be here or in profile?
}