package com.ft_chess.ft_trans.repositories;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.ft_chess.ft_trans.entities.Tokens;


public interface TokenRepo extends JpaRepository<Tokens, UUID>{

    Optional<Tokens> getTokensByJti(UUID jti);

    @Modifying
    @Query("""
        UPDATE Tokens t SET t.revoked=true WHERE t.jti=:jti AND t.revoked=false
    """)
    // maybe this is better...
    // @Query("""
        // UPDATE Tokens SET revoked=true WHERE jti=:jti AND revoked=false
    // """)
    int revokeIfnotRevoked(@Param("jti")UUID jti);
    
}