package com.ft_chess.ft_trans.entities;

import java.util.Date;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name="tokens")
public class Tokens {
    @Id
    private UUID jti;

    @Column(name="user_id")
    private Long userId;
 
    private boolean revoked;

    @Column(name="created_at")
    private Date createdAt;
    
    @Column(name="expires_at")
    private Date expiresAt;

}
