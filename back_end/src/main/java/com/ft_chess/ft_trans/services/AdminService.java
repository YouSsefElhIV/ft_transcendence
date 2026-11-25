package com.ft_chess.ft_trans.services;

import java.util.Date;
import java.util.Map;
import java.util.HashMap;

import org.springframework.data.domain.Sort;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.ft_chess.ft_trans.entities.AccountStatus;
import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.exceptions.MissingEloException;
import com.ft_chess.ft_trans.records.SuspendRecord;
import com.ft_chess.ft_trans.records.UpdateRatingRecord;
import com.ft_chess.ft_trans.records.UserRecord;
import com.ft_chess.ft_trans.records.UsernameRecord;
import com.ft_chess.ft_trans.repositories.AccountStatusRepo;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;

@Service
@AllArgsConstructor
public class AdminService {

    private UserRepo userRepo;
    private AccountStatusRepo accountStatusRepo;
    private EloRepo eloRepo;
    // For Websocket
    private final SimpMessagingTemplate message;

    public ResponseEntity<?> getUsers(int pageNo, int pageSize, String sortBy, String searchFor, String sortDirection){

        Sort sort = null;
        Map<String, String> sortByMap = Map.of(
            "username", "u.username",
            "joiningDate", "p.joiningDate",
            "oauthProvider", "u.oauthProvider");

        if (sortByMap.get(sortBy) != null && sortDirection.equals("ASC")){
            sort = Sort.by(sortByMap.get(sortBy)).ascending();
        }
        else if (sortByMap.get(sortBy) != null && sortDirection.equals("DESC")){
            sort = Sort.by(sortByMap.get(sortBy)).descending();
        }

        Pageable userPage = PageRequest.of(pageNo, pageSize, sort);
        if (searchFor != null){
            System.out.println("old seachFor == " + searchFor);
            searchFor = searchFor.replaceAll("%", "!%").replaceAll("_", "!_");
            System.out.println("new seachFor == " + searchFor);
            Page<UserRecord> users = userRepo.findUser(searchFor, userPage);

            return ResponseEntity.status(200).body(users);
        }

        Page<UserRecord> users = userRepo.findAllUsers(userPage);


        return ResponseEntity.status(200).body(users);
    }

    public ResponseEntity<?> banUser(UsernameRecord req){

        String requestOwnerUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        if (requestOwnerUsername.equals(req.username()))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You can't ban yourself");
        
        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow( () -> new UsernameNotFoundException("User not found"));
        AccountStatus userAccount = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow( () -> new UsernameNotFoundException("User not found"));

        userAccount.setBanned(true);
        accountStatusRepo.save(userAccount);

        // 
        Map<String, String> res = new HashMap<>();

        res.put("status", "band");
        res.put("message", "You have been banned!");

        message.convertAndSendToUser(user.getUsername(), "/topic/notification", res);

        
        return ResponseEntity.status(200).body("User has been banned");
    }

    public ResponseEntity<?> unBanUser(UsernameRecord req){

        String requestOwnerUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        if (requestOwnerUsername.equals(req.username()))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You can't unban yourself");

        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow( () -> new UsernameNotFoundException("User not found"));

        AccountStatus userAccount = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow( () -> new UsernameNotFoundException("User not found"));

        userAccount.setBanned(false);
        accountStatusRepo.save(userAccount);
        
        return ResponseEntity.status(200).body("User has been set");
    }

    public ResponseEntity<?> deleteUser(UsernameRecord req) {

        String requestOwnerUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        if (requestOwnerUsername.equals(req.username()))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You can't delete yourself");

        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));

        userRepo.deleteById(user.getUserId());


// 

        Map<String, String> res = new HashMap<>();

        res.put("status", "band");
        res.put("message", "You have unband!");

        message.convertAndSendToUser(user.getUsername(), "/topic/notification", res);

        return ResponseEntity.status(HttpStatus.OK).body("User has been deleted");
    }

    public ResponseEntity<?> grantAdmin(UsernameRecord req) {

        String requestOwnerUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        if (requestOwnerUsername.equals(req.username()))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You can't promote yourself");

        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));

        user.setRole("ADMIN");
        userRepo.save(user);
        return ResponseEntity.status(HttpStatus.OK).body("User has been promoted");
    }

    public ResponseEntity<?> revokeAdmin(UsernameRecord req) {

        String requestOwnerUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        if (requestOwnerUsername.equals(req.username()))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You can't demote yourself");

        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));

        user.setRole("USER");
        userRepo.save(user);
        return ResponseEntity.status(HttpStatus.OK).body("User has been demoted");
    }

    public ResponseEntity<?> suspendUser(SuspendRecord req) {

        String requestOwnerUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        if (requestOwnerUsername.equals(req.username()))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You can't suspend yourself");

        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));
        AccountStatus userAccount = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow( () -> new UsernameNotFoundException("User not found"));
        Date currDate = new Date();

        if (currDate.after(req.suspendTime()) || currDate.getTime() > (req.suspendTime().getTime() - 4 * 60 * 1000))
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid suspend time");
        
        userAccount.setSuspendTime(req.suspendTime());
        accountStatusRepo.save(userAccount);

        // 

        Map<String, String> res = new HashMap<>();

        res.put("status", "band");
        res.put("message", "You have been suspend!");

        message.convertAndSendToUser(user.getUsername(), "/topic/notification", res);

        return ResponseEntity.status(HttpStatus.OK).body("User has been suspended");
    }

    public ResponseEntity<?> unSuspendUser(UsernameRecord req) {

        String requestOwnerUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        if (requestOwnerUsername.equals(req.username()))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You can't unsuspend yourself");

        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));
        AccountStatus userAccount = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow( () -> new UsernameNotFoundException("User not found"));
        
        userAccount.setSuspendTime(null);
        accountStatusRepo.save(userAccount);

        return ResponseEntity.status(HttpStatus.OK).body("suspension has been removed");
    }

    @Transactional 
    public ResponseEntity<?> updateRating(UpdateRatingRecord req)  { // bug was here, i dont knwo if it was fixed

        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));

        // i dont know why i was using orELse here instead of orElseThrow...
        Elo rapid = eloRepo.findByKeyPlayerIdAndKeyRatingType(user.getUserId(), "rapid").orElseThrow( () -> new MissingEloException());
        rapid.setRatingValue(req.rapid());

        Elo blitz = eloRepo.findByKeyPlayerIdAndKeyRatingType(user.getUserId(), "blitz").orElseThrow( () -> new MissingEloException());
        blitz.setRatingValue(req.blitz());

        Elo bullet = eloRepo.findByKeyPlayerIdAndKeyRatingType(user.getUserId(), "bullet").orElseThrow( () -> new MissingEloException());
        bullet.setRatingValue(req.bullet());

        eloRepo.save(rapid);
        eloRepo.save(blitz);
        eloRepo.save(bullet);

        return ResponseEntity.status(HttpStatus.OK).body("Rating has been updated successfully");
    }

}


