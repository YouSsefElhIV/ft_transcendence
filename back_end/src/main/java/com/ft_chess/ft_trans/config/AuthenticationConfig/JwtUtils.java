package com.ft_chess.ft_trans.config.AuthenticationConfig;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;

import com.ft_chess.ft_trans.entities.Tokens;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.TokenRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
@RequiredArgsConstructor
public class JwtUtils {

    private final UserRepo userRepo;
    private final TokenRepo tokenRepo;

    @Value("${jwt.refresh_expiration}")
    private Long jwtRefreshExpiration;

    @Value("${jwt.longer_refresh_expiration}")
    private Long jwtLongerRefreshExpiration;


    @Value("${jwt.expiration}")
    private Long jwtExpiration;

    @Value("${jwt.secret}")
    private String jwtKey;

    private SecretKey key;

    @PostConstruct
    private void keyInit(){
        this.key = Keys.hmacShaKeyFor(jwtKey.getBytes(StandardCharsets.UTF_8));
    }

// changed here the username --> userId.
    
    public String generateToken(Long userId){
        Map<String, Object> claims = new HashMap<>();

        claims.put("TYPE", "ACCESS_TOKEN");

        return Jwts
        .builder()
        .setClaims(claims)
        .setIssuedAt(new Date(System.currentTimeMillis()))
        .setSubject(userId.toString())
        .setExpiration(new Date(System.currentTimeMillis() + jwtExpiration))
        .signWith(key)
        .compact();
    }

    public boolean validatToken(String token){
        try{
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
            if (!extractType(token).equals("ACCESS_TOKEN"))
                return false;
            return true;
        } catch(Exception e){
            log.error("Something is wrong with the jwt {" + e + "}");
        }
        return false;
    }

    private String extractType(String token) {
        Map<String, Object> claims = Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody();
        return (String)(claims.get("TYPE"));
    }

    public String generateRefreshToken(String username, boolean rememberMe){
        Map<String, Object> claims = new HashMap<>();

        UUID jti = UUID.randomUUID();
        claims.put("REMEMBER_ME", rememberMe);
        claims.put("TYPE", "REFRESH_TOKEN");
        Long expTime = jwtRefreshExpiration;
        if (rememberMe)
            expTime = jwtLongerRefreshExpiration;
        String token = Jwts
        .builder()
        .setClaims(claims)
        .setIssuedAt(new Date(System.currentTimeMillis()))
        .setSubject(username)
        .setExpiration(new Date(System.currentTimeMillis() + expTime))
        .setId(jti.toString())
        .signWith(key)
        .compact();

        return token;
    }

    public boolean validatRefreshToken(String token){
        try{
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
            Users user = userRepo.getUsersByUsername(extractUsername(token)).orElseThrow(() -> new UsernameNotFoundException("Username not found"));
            Tokens refresh = tokenRepo.getTokensByJti((UUID.fromString(extractJti(token)))).orElseThrow(() -> new EntityNotFoundException("Token Invalid"));
            if (!extractType(token).equals("REFRESH_TOKEN") || !refresh.getUserId().equals(user.getUserId()) || refresh.isRevoked() == true)
                return false;
            return true;
        } catch(Exception e){
            log.error("Something is wrong with the jwt {" + e + "}");
        }
        return false;
    }

    public String extractJti(String token){
        return Jwts.parserBuilder()
        .setSigningKey(key)
        .build()
        .parseClaimsJws(token)
        .getBody()
        .getId();
    }

    public Long extractUserId(String token){
        String userId = Jwts.parserBuilder()
        .setSigningKey(key)
        .build()
        .parseClaimsJws(token)
        .getBody()
        .getSubject();

        return Long.parseLong(userId);
    }

    public String extractUsername(String token){
        return Jwts.parserBuilder()
        .setSigningKey(key)
        .build()
        .parseClaimsJws(token)
        .getBody()
        .getSubject();
    }

    public Date extractIssueDate(String token){
        return Jwts.parserBuilder()
        .setSigningKey(key)
        .build()
        .parseClaimsJws(token)
        .getBody()
        .getIssuedAt();
    }

    public Date extractExpireDate(String token){
        return Jwts.parserBuilder()
        .setSigningKey(key)
        .build()
        .parseClaimsJws(token)
        .getBody()
        .getExpiration();
    }

    public boolean extractRememberMe(String token){
        Map<String, Object> claims = Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody();
        return (boolean)(claims.get("REMEMBER_ME"));
    }

    public String generateResetToken(Long userId){
        Map<String, Object> claims = new HashMap<>();

        claims.put("TYPE", "RESET_TOKEN");

        return Jwts
        .builder()
        .setClaims(claims)
        .setIssuedAt(new Date(System.currentTimeMillis()))
        .setSubject(userId.toString())
        .setExpiration(new Date(System.currentTimeMillis() + 180000)) // 3 minutes.
        .signWith(key)
        .compact();
    }

    public boolean validatResetToken(String token){
        try{
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
            if (!extractType(token).equals("RESET_TOKEN"))
                return false;
            return true;
        } catch(Exception e){
            log.error("3Something is wrong with the jwt {" + e + "}");
        }
        return false;
    }

    public String generate2FaToken(Long userId){
        Map<String, Object> claims = new HashMap<>();

        Users user = userRepo.getUsersByUserId(userId).orElseThrow(() -> new UsernameNotFoundException("Username not found"));

        claims.put("TYPE", "2FA_TOKEN");
        claims.put("email", user.getEmail());

        return Jwts
        .builder()
        .setClaims(claims)
        .setIssuedAt(new Date(System.currentTimeMillis()))
        .setSubject(userId.toString())
        .setExpiration(new Date(System.currentTimeMillis() + 180000)) // 3 minutes.
        .signWith(key)
        .compact();
    }

    public boolean validat2FaToken(String token){
        try{
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
            if (!extractType(token).equals("2FA_TOKEN"))
                return false;
            return true;
        } catch(Exception e){
            log.error("3Something is wrong with the jwt {" + e + "}");
        }
        return false;
    }

    public String extractEmail(String token) {
        Map<String, Object> claims = Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody();
        return (String)(claims.get("email"));
    }

}

