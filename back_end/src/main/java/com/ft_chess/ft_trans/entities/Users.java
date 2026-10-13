package com.ft_chess.ft_trans.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name="users")
public class Users {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name="user_id")
    private Long userId;

    private String username;
 
    private String email;

    private String password;
    
    private String image;

    @Column(name="oauth_provider")
    private String oauthProvider;

    @Column(name="two_fa")
    private boolean twoFa;

    @Column(name="roles")
    private String role;

}
