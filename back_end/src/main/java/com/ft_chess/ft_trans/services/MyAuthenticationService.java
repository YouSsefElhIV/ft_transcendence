package com.ft_chess.ft_trans.services;

import org.springframework.security.core.Authentication;

import java.sql.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.ott.InvalidOneTimeTokenException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.ft_chess.ft_trans.config.JwtUtils;
import com.ft_chess.ft_trans.entities.AccountStatus;
import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.EloPrivateKey;
import com.ft_chess.ft_trans.entities.Player;
import com.ft_chess.ft_trans.entities.Tokens;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.AccountStatusRepo;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.TokenRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;

@AllArgsConstructor
@Service
public class MyAuthenticationService {

    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final UserRepo userRepo;
    private final PlayerRepo playerRepo;
    private final AccountStatusRepo accountStatusRepo;
    private final EloRepo eloRepo;
    private final AuthenticationManager authManager;
    private final TokenRepo tokenRepo;

    public ResponseEntity<Map<String, String>> login(LoginRecord req){
        Authentication auth = authManager.authenticate(new UsernamePasswordAuthenticationToken(req.username(), req.password()));
        final UserDetails userDetails = (UserDetails) auth.getPrincipal();
        Users user = userRepo.getUsersByUsername(userDetails.getUsername()).get();
        String token = jwtUtils.generateToken(userDetails.getUsername());
        String refreshToken = jwtUtils.generateRefreshToken(userDetails.getUsername(), req.rememberMe());
        
        Tokens refresh = new Tokens();
        refresh.setCreatedAt(jwtUtils.extractIssueDate(refreshToken));
        refresh.setExpiresAt(jwtUtils.extractExpireDate(refreshToken));
        refresh.setRevoked(false);
        refresh.setUserId(user.getUserId());
        refresh.setJti(UUID.fromString(jwtUtils.extractJti(refreshToken)));
        tokenRepo.save(refresh);
        
        Map<String, String> tokens = new HashMap<>();
        tokens.put("ACCESS TOKEN", token);
        tokens.put("REFRESH TOKEN", refreshToken);
        return ResponseEntity.status(HttpStatus.OK).body(tokens);
    }

    @Transactional
    public ResponseEntity<String> register(RegisterRecord req){
        if (userRepo.existsByUsername(req.username()))
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already exist");
        if (userRepo.existsByEmail(req.email()))
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Email already exist");
        if (!req.password().equals(req.confirmPassword()))
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Passwords does not match");
        Users user = new Users();
        Player player = new Player();
        AccountStatus accountStatus = new AccountStatus();
        Elo elo = new Elo();
        EloPrivateKey eloKey = new EloPrivateKey();

        user.setEmail(req.email());
        user.setUsername(req.username());
        user.setPassword(passwordEncoder.encode(req.password()));
        userRepo.save(user);

        player.setPlayerId(user.getUserId());
        player.setJoiningDate(new Date(System.currentTimeMillis()));
        player.setUsernameLastUpdate(new Date(System.currentTimeMillis()));
        playerRepo.save(player);

        accountStatus.setAccountId(user.getUserId());
        accountStatusRepo.save(accountStatus);

        eloKey.setPlayerId(user.getUserId());
        eloKey.setRatingType("rapid");

        elo.setKey(eloKey);
        elo.setRatingValue(400);
        eloRepo.save(elo);
        
        eloKey.setRatingType("blitz");
        eloRepo.save(elo);
        
        eloKey.setRatingType("bullet");
        eloRepo.save(elo);

        return ResponseEntity.status(HttpStatus.OK).body("User created successfully");
    }

    public String logout(RefreshRecord req){
        String username = jwtUtils.extractUsername(req.token());
        Users user = userRepo.getUsersByUsername(username).orElseThrow(() -> new UsernameNotFoundException("Username not found"));
        Tokens refresh = tokenRepo.getTokensByJti(UUID.fromString(jwtUtils.extractJti(req.token())))
                                    .orElseThrow(() -> new InvalidOneTimeTokenException("Token does not exist"));

        if (jwtUtils.validatRefreshToken(req.token()) && user.getUserId().equals(refresh.getUserId()))
        {
            refresh.setRevoked(true);
            tokenRepo.save(refresh);
            return "Logout success";
        }
        return ("Logout failed");
    }

    @Transactional
    public ResponseEntity<Map<String, String>> refreshToken(RefreshRecord req){
        String reqToken = req.token();
        if (!jwtUtils.validatRefreshToken(reqToken))
            throw new InvalidOneTimeTokenException("Invalid Token");
        Tokens refresh = tokenRepo.getTokensByJti(UUID.fromString(jwtUtils.extractJti(reqToken))).orElseThrow(() -> new EntityNotFoundException("Invalid Token"));
        Users user = userRepo.getUsersByUserId(refresh.getUserId()).orElseThrow(() -> new UsernameNotFoundException("User not found"));

        int check = tokenRepo.revokeIfnotRevoked(refresh.getJti());
        if (check == 0){
            throw new InvalidOneTimeTokenException("Invalid Token");
        }

        String token = jwtUtils.generateToken(user.getUsername());
        String refreshToken = jwtUtils.generateRefreshToken(user.getUsername(), false);
        Tokens newRefresh = new Tokens();
        
        newRefresh.setCreatedAt(jwtUtils.extractIssueDate(refreshToken));
        newRefresh.setExpiresAt(jwtUtils.extractExpireDate(refreshToken));
        newRefresh.setUserId(user.getUserId());
        newRefresh.setJti(UUID.fromString(jwtUtils.extractJti(refreshToken)));
        newRefresh.setRevoked(false);
        tokenRepo.save(newRefresh);

        Map<String, String> tokens = new HashMap<>();
        tokens.put("ACCESS TOKEN", token);
        tokens.put("REFRESH TOKEN", refreshToken);

        return ResponseEntity.status(HttpStatus.OK).body(tokens);
    }
}
