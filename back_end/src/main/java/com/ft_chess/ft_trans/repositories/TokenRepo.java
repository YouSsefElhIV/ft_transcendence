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
    @Query(value="""
        UPDATE tokens SET revoked=true WHERE jti=:jti AND revoked=false
    """, nativeQuery=true)
    int revokeIfnotRevoked(@Param("jti")UUID jti);

    @Modifying
    @Query(value="""
        UPDATE tokens SET revoked=true WHERE user_id=:userId AND revoked=false
    """, nativeQuery=true)
    void revokeAllTokens(@Param("userId") Long userId);
    
}