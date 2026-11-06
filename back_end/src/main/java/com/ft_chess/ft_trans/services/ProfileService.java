package com.ft_chess.ft_trans.services;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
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
import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor 
public class ProfileService {
    private final UserRepo userRepo;
    private final JwtUtils jwtUtils;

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
}
