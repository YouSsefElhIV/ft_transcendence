package com.ft_chess.ft_trans.config;

import org.springframework.security.core.Authentication;

import java.sql.Date;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.entities.AccountStatus;
import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.EloPrivateKey;
import com.ft_chess.ft_trans.entities.Player;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.AccountStatusRepo;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;

@AllArgsConstructor
@RestController
public class MyAuthentication {

    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final UserRepo userRepo;
    private final PlayerRepo playerRepo;
    private final AccountStatusRepo accountStatusRepo;
    private final EloRepo eloRepo;
    private final AuthenticationManager authManager;

    public record RegisterRecord(
        @NotBlank @Size(min=3, max=40) String username,
        @NotBlank @Email String email,
        @NotBlank @Size(min=8, max=120) String password,
        @NotBlank @Size(min=8, max=120) String confirmPassword)
    {}

    public record LoginRecord(
        @NotBlank  String username,
        @NotBlank  String password)
    {}

    @PostMapping("/login")
    public String login(@Valid @RequestBody LoginRecord req){
        Authentication auth = authManager.authenticate(new UsernamePasswordAuthenticationToken(req.username(), req.password()));
        final UserDetails userDetails = (UserDetails) auth.getPrincipal();
        return jwtUtils.generateToken(userDetails.getUsername());
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@Valid @RequestBody RegisterRecord req){

        if (userRepo.existsByUsername(req.username())){
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already exist");
        }
        if (userRepo.existsByEmail(req.email())){
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Email already exist");
        }
        if (!req.password().equals(req.confirmPassword())){
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("passwords does not match");
        }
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

        String token = login(new LoginRecord(req.username(), req.password()));
        // String token = jwtUtils.generateToken(req.username());
        return ResponseEntity.status(HttpStatus.CREATED).body(token);
    }

    // @PostMapping("/refresh")
    // public String refreshToken(){

    // }
}
