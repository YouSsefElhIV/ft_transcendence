package com.ft_chess.ft_trans.config;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class JwtUtils {

    // @Value("${jwt.refresh_expiration}")
    // private int jwtRefreshExpiration;

    // @Value("${jwt.refresh_expiration_update}")
    // private int jwtRefreshExpirationUpdate;


    @Value("${jwt.expiration}")
    private int jwtExpiration;

    @Value("${jwt.secret}")
    private String jwtKey;

    private SecretKey key;

    @PostConstruct
    private void keyInit(){
        this.key = Keys.hmacShaKeyFor(jwtKey.getBytes(StandardCharsets.UTF_8));
    }


    public String generateToken(String username){
        // Map<String, Object> claims = new HashMap<>();
        // here i can set the id and other shit i want in the token.
        // claims.put()

        return Jwts
        .builder()
        .setIssuedAt(new Date(System.currentTimeMillis()))
        .setSubject(username)
        .setExpiration(new Date(System.currentTimeMillis() + jwtExpiration))
        .signWith(key)
        .compact();
    }

    public boolean validatToken(String token){
        try{
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
            return true;
        } catch(Exception e){
            log.error("Something is wrong with the jwt {" + e + "}");
        }
        return false;
    }

    public String extractUsername(String token){
        return Jwts.parserBuilder()
        .setSigningKey(key)
        .build()
        .parseClaimsJws(token)
        .getBody()
        .getSubject();
    }

    public int extractVersion(String token){
        return 10; // to be added later
    }

}
