package com.ft_chess.ft_trans.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.records.SuspendRecord;
import com.ft_chess.ft_trans.records.UpdateRatingRecord;
import com.ft_chess.ft_trans.records.UsernameRecord;
import com.ft_chess.ft_trans.services.AdminService;

import jakarta.validation.Valid;
import lombok.AllArgsConstructor;

@RestController
@RequestMapping("/admin")
@AllArgsConstructor
public class AdminController {

    AdminService adminService;

    @GetMapping("/get-users")
    public ResponseEntity<?> getUsers(@RequestParam(defaultValue="0", required=false) int pageNo, @RequestParam(defaultValue="20", required=false) int pageSize,
                                        @RequestParam(required=false, defaultValue="username") String sortBy, @RequestParam(required=false, defaultValue="ASC") String sortDirection, @RequestParam(required=false) String searchFor){
        return adminService.getUsers(pageNo, pageSize, sortBy, searchFor, sortDirection);
    }

    @PostMapping("/ban")
    public ResponseEntity<?> banUser(@Valid @RequestBody UsernameRecord req){
        return adminService.banUser(req);
    }

    @PostMapping("/unban")
    public ResponseEntity<?> unbanUser(@Valid @RequestBody UsernameRecord req){
        return adminService.unBanUser(req);
    }

    @PostMapping("/suspend-user")
    public ResponseEntity<?> suspendUser(@Valid @RequestBody SuspendRecord req){
        return adminService.suspendUser(req);
    }

    @PostMapping("/unsuspand-user")
    public ResponseEntity<?> unSuspendUser(@Valid @RequestBody UsernameRecord req){
        return adminService.unSuspendUser(req);
    }

    @DeleteMapping("/delete-user")
    public ResponseEntity<?> deleteUser(@Valid @RequestBody UsernameRecord req){
        return adminService.deleteUser(req);
    }


    @PostMapping("/grant-privilege")
    public ResponseEntity<?> grantAdmin(@Valid @RequestBody UsernameRecord req){
        return adminService.grantAdmin(req);
    }

    @PostMapping("/revoke-privilege")
    public ResponseEntity<?> revokeAdmin(@Valid @RequestBody UsernameRecord req){
        return adminService.revokeAdmin(req);
    }

    // @PostMapping("/update-username")
    // public ResponseEntity<?> updateUsername(@Valid @RequestBody UpdateUsernameRecord req){
    //     return adminService.deleteUser(request);
    // }

    // @PostMapping("/update-picture")
    // public ResponseEntity<?> updatePicture(@Valid @RequestBody UpdatePictureRecord req){
    //     return adminService.deleteUser(request);
    // }

    @PostMapping("/update-rating")
    public ResponseEntity<?> updateRating(@Valid @RequestBody UpdateRatingRecord req){
        return adminService.updateRating(req);
    }
}