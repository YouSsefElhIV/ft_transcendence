package com.ft_chess.ft_trans.services;

import java.util.Date;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Sort;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.ft_chess.ft_trans.entities.AccountStatus;
import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.records.SuspendRecord;
import com.ft_chess.ft_trans.records.UpdateRatingRecord;
import com.ft_chess.ft_trans.records.UserRecord;
import com.ft_chess.ft_trans.records.UsernameRecord;
import com.ft_chess.ft_trans.repositories.AccountStatusRepo;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor
public class AdminService {

    private UserRepo userRepo;
    private AccountStatusRepo accountStatusRepo;
    private EloRepo eloRepo;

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

        System.out.println("looking for: " + searchFor);

        Pageable userPage = PageRequest.of(pageNo, pageSize, sort);
        if (searchFor != null){
            Page<UserRecord> users = userRepo.findUser(searchFor, userPage);

            return ResponseEntity.status(200).body(users);
        }

        Page<UserRecord> users = userRepo.findAllUsers(userPage);


        return ResponseEntity.status(200).body(users);
    }

    public ResponseEntity<?> banUser(UsernameRecord req){
        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow( () -> new UsernameNotFoundException("User not found"));

        AccountStatus userAccount = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow( () -> new UsernameNotFoundException("User not found"));

        userAccount.setBanned(true);
        accountStatusRepo.save(userAccount);
        
        return ResponseEntity.status(200).body("User has been banned");
    }

    public ResponseEntity<?> unBanUser(UsernameRecord req){
        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow( () -> new UsernameNotFoundException("User not found"));

        AccountStatus userAccount = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow( () -> new UsernameNotFoundException("User not found"));

        userAccount.setBanned(false);
        accountStatusRepo.save(userAccount);
        
        return ResponseEntity.status(200).body("User has been set");
    }

    public ResponseEntity<?> deleteUser(UsernameRecord req) {

        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));

        userRepo.deleteById(user.getUserId());
        return ResponseEntity.status(HttpStatus.OK).body("User has been deleted");
    }

    public ResponseEntity<?> grantAdmin(UsernameRecord req) {

        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));

        user.setRole("ADMIN");
        userRepo.save(user);
        return ResponseEntity.status(HttpStatus.OK).body("User has been promoted");
    }

    public ResponseEntity<?> revokeAdmin(UsernameRecord req) {

        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));

        user.setRole("USER");
        userRepo.save(user);
        return ResponseEntity.status(HttpStatus.OK).body("User has been demoted");
    }

    public ResponseEntity<?> suspendUser(SuspendRecord req) {
        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));
        AccountStatus userAccount = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow( () -> new UsernameNotFoundException("User not found"));
        Date currDate = new Date();

        if (currDate.after(req.suspendTime()) || currDate.getTime() > (req.suspendTime().getTime() - 4 * 60 * 1000))
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid suspend time");
        
        userAccount.setSuspendTime(req.suspendTime());
        accountStatusRepo.save(userAccount);

        return ResponseEntity.status(HttpStatus.OK).body("User has been suspended");
    }

    public ResponseEntity<?> unSuspendUser(UsernameRecord req) {
        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));
        AccountStatus userAccount = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow( () -> new UsernameNotFoundException("User not found"));
        
        userAccount.setSuspendTime(null);
        accountStatusRepo.save(userAccount);

        return ResponseEntity.status(HttpStatus.OK).body("suspension has been removed");
    }

    public ResponseEntity<?> updateRating(UpdateRatingRecord req) {

        Users user = userRepo.getUsersByUsername(req.username()).orElseThrow(() -> new UsernameNotFoundException("User not found"));
        List<Elo> targetCurrentRating = eloRepo.findByKeyPlayerId(user.getUserId());

        if (targetCurrentRating.isEmpty() || targetCurrentRating.size() != 3)
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Error with the rating");

        targetCurrentRating.get(0).setRatingValue(req.blitz());
        targetCurrentRating.get(1).setRatingValue(req.rapid());
        targetCurrentRating.get(2).setRatingValue(req.bullet());

        eloRepo.save(targetCurrentRating.get(0));
        eloRepo.save(targetCurrentRating.get(1));
        eloRepo.save(targetCurrentRating.get(2));

        return ResponseEntity.status(HttpStatus.OK).body("Rating has been updated successfully");
    }

}


