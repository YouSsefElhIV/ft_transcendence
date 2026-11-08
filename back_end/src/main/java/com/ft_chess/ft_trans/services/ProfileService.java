package com.ft_chess.ft_trans.services;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.records.FriendsRecord;
import com.ft_chess.ft_trans.records.FullPlayerDataRecord;
import com.ft_chess.ft_trans.records.GamesRecord;
import com.ft_chess.ft_trans.records.PlayerDataRecord;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.config.AuthenticationConfig.JwtUtils;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor 
public class ProfileService {
    private final UserRepo userRepo;
    private final JwtUtils jwtUtils;
    private final PasswordEncoder passwordEncoder;


    public ResponseEntity<?> getPlayerData(String username, HttpServletRequest request) {

        if (userRepo.existsByUsername(username) == false)
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User does not exist");

        Cookie[] cookies = request.getCookies();
        String token = null;

        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("accessToken")){
                    token = c.getValue();
                    break;
                }
            }

            
            Long userId = jwtUtils.extractUserId(token);
            Users requestOwner = userRepo.getUsersByUserId(userId).orElseThrow( () -> new UsernameNotFoundException("User not found"));
            Users userSeached = userRepo.getUsersByUsername(username).orElseThrow( () -> new UsernameNotFoundException("User not found"));
            
            System.out.println("DEBBUGING: i have username = " + username + " i have the owner = "
             + requestOwner.getUsername() + " i have the taret = username = " + userSeached.getUsername() );
            System.out.println("is it null ? " + userSeached.getUserId());
            PlayerDataRecord player = userRepo.getPlayerData(username, userSeached.getUserId());
           
            if (player == null){
                return ResponseEntity.status(404).body("User not found");
            }

            List<GamesRecord> games = userRepo.getPlayerGames(userSeached.getUserId(), 10);
            List<FriendsRecord> friends = userRepo.getPlayerFriends(userSeached.getUserId(), 3);
            if (requestOwner.getUsername().equals(username)){
                FullPlayerDataRecord data = new FullPlayerDataRecord(player, games, friends, true);

                return ResponseEntity.status(HttpStatus.OK).body( data );
                
            }else{

                FullPlayerDataRecord data = new FullPlayerDataRecord(player, games, friends, false);

                return ResponseEntity.status(HttpStatus.OK).body( data );
            }
        }

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid or missing token");

    }

	public ResponseEntity<?> getPlayerGames(String username, HttpServletRequest request, int pageNo, int pageSize, String sortByMode, String sortByResult) {

        if (userRepo.existsByUsername(username) == false)
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User does not exist");

        Users user = userRepo.getUsersByUsername(username).orElseThrow( () -> new UsernameNotFoundException("User nor found"));

        Pageable userPage = PageRequest.of(pageNo, pageSize);

        Page<GamesRecord> gamesSortedByMode = userRepo.getAllPlayersGameWithSorting(user.getUserId(), sortByMode, sortByResult, userPage);

        return ResponseEntity.status(HttpStatus.OK).body( gamesSortedByMode );


	}

    public ResponseEntity<?> getPlayerFriends(String username, HttpServletRequest request, int pageNo, int pageSize) {

        if (userRepo.existsByUsername(username) == false)
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User does not exist");

        Users user = userRepo.getUsersByUsername(username).orElseThrow( () -> new UsernameNotFoundException("User nor found"));

        Pageable userPage = PageRequest.of(pageNo, pageSize);

        Page<FriendsRecord> friends = userRepo.getPlayerAllFriends(user.getUserId(), userPage);

        System.out.println("");

        return ResponseEntity.status(HttpStatus.OK).body( friends );

    }

    public ResponseEntity<?> updatePassword(HttpServletRequest request, String currentPassword,
            String password, String confirmPassword) {
                System.out.println("i have currPAssword == " + currentPassword);
                System.out.println("i have newPassword == " + password);
                System.out.println("i have confirm == " + confirmPassword);

        if (!password.equals(confirmPassword)){
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Passwords must match");
        }

        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("accessToken")){
                    token = c.getValue();
                    break;
                }
            }
            if (token != null){
                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(token)).orElseThrow( () -> new UsernameNotFoundException("User not found"));
                if (passwordEncoder.matches(currentPassword, user.getPassword()) == true){
                    if (currentPassword.equals(password))
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Same password");
                    System.out.println("good the passwords match now i just need to save the new password which is: " + password);
                    user.setPassword(passwordEncoder.encode(password));
                    userRepo.save(user);
                    return ResponseEntity.status(HttpStatus.OK).body("Password has been changed successfully");
                }else{
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Incorrect password");
                }
            }
        }

        return  ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }

    public ResponseEntity<?> updateTwoFa(HttpServletRequest request, Boolean twoFa) {

        System.out.println("1: " + twoFa);

        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("accessToken")){
                    token = c.getValue();
                    break;
                }
            }
            if (token != null){
                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(token)).orElseThrow( () -> new UsernameNotFoundException("User not found"));

                user.setTwoFa(twoFa);
                userRepo.save(user);

                if (twoFa == true)
                    return ResponseEntity.status(200).body("twoFa has been enabled");
                else
                    return ResponseEntity.status(200).body("twoFa has been disabled");
            }
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }

    public ResponseEntity<?> getTwoFaValue(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("accessToken")){
                    token = c.getValue();
                    break;
                }
            }
            if (token != null){

                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(token)).orElseThrow( () -> new UsernameNotFoundException("User not found"));

                return ResponseEntity.status(HttpStatus.OK).body(Map.of("twoFa", user.isTwoFa()));

            }
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }
}
