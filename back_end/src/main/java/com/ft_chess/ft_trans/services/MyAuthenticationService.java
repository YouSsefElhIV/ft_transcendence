package com.ft_chess.ft_trans.services;

import org.springframework.security.core.Authentication;

import org.springframework.http.HttpHeaders;
import java.util.Date;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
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
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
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

    public ResponseEntity<?> login(LoginRecord req){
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
        

    ResponseCookie accessCookie = ResponseCookie.from("accessToken", token)
            .httpOnly(true)
            .secure(false)      // true in production (HTTPS)
            .path("/")
            .maxAge((jwtUtils.extractExpireDate(token).getTime() - System.currentTimeMillis()) / 1000)
            .sameSite("Lax")
            .build();

    ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", refreshToken)
            .httpOnly(true)
            .secure(false)      // true in production
            .path("/")
            .maxAge((jwtUtils.extractExpireDate(refreshToken).getTime() - System.currentTimeMillis()) / 1000)
            .sameSite("Lax")
            .build();

        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
            .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
            .body(Map.of("message", "Login successful"));
    }

    @Transactional
    public ResponseEntity<String> register(RegisterRecord req){
        if (userRepo.existsByUsername(req.username()) || userRepo.existsByEmail(req.email()))
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Account already exist");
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

        return ResponseEntity.status(HttpStatus.CREATED).body("User created successfully");
    }

    public ResponseEntity<?> logout(HttpServletRequest request){
        Cookie[] cookies = request.getCookies();
        String refreshToken = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("refreshToken")){
                    refreshToken = c.getValue();
                    break;
                }
            }
            String username = jwtUtils.extractUsername(refreshToken);
            Users user = userRepo.getUsersByUsername(username).orElseThrow(() -> new UsernameNotFoundException("Username not found"));
            Tokens refresh = tokenRepo.getTokensByJti(UUID.fromString(jwtUtils.extractJti(refreshToken)))
                                        .orElseThrow(() -> new InvalidOneTimeTokenException("Token does not exist"));
    
            if (jwtUtils.validatRefreshToken(refreshToken) && user.getUserId().equals(refresh.getUserId()))
            {
                refresh.setRevoked(true);
                tokenRepo.save(refresh);
                ResponseCookie accessCookie = ResponseCookie.from("accessToken", "")
                .httpOnly(true)
                .secure(false)      // true in production (HTTPS)
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();
    
                ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", "")
                .httpOnly(true)
                .secure(false)      // true in production
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();    
            return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
                .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
                .body("Logout successful");
            }
        }
        return ResponseEntity.badRequest()
            .body("Logout failed");
    }

    //to be re checked......
    @Transactional
    public ResponseEntity<?> refreshToken(HttpServletRequest request){
        String reqToken = null;
        Cookie[] cookies = request.getCookies();
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("refreshToken")){
                    reqToken = c.getValue();
                    break;
                }
            }
        }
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

    ResponseCookie accessCookie = ResponseCookie.from("accessToken", token)
            .httpOnly(true)
            .secure(false)      // true in production (HTTPS)
            .path("/")
            .maxAge((jwtUtils.extractExpireDate(token).getTime() - System.currentTimeMillis()) / 1000)
            .sameSite("Lax")
            .build();

    ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", refreshToken)
            .httpOnly(true)
            .secure(false)      // true in production
            .path("/")
            .maxAge((jwtUtils.extractExpireDate(refreshToken).getTime() - System.currentTimeMillis()) / 1000)
            .sameSite("Lax")
            .build();

        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
            .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
            .body(Map.of("message", "Login successful"));
    }
}
