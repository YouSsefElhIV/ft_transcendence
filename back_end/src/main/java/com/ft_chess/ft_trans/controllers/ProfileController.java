package com.ft_chess.ft_trans.controllers;

import java.io.IOException;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.ft_chess.ft_trans.records.TwoFaRecord;
import com.ft_chess.ft_trans.records.UpdatePasswordRecord;
import com.ft_chess.ft_trans.records.ChangeUsernameRecord;
import com.ft_chess.ft_trans.records.NewUsernameRecord;
import com.ft_chess.ft_trans.records.UpdateBioRecord;
import com.ft_chess.ft_trans.services.ProfileService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;

@RestController 
@RequestMapping ("/api")
@AllArgsConstructor 
public class ProfileController {
    ProfileService profileService;

    @GetMapping("/players/{username}")
    public ResponseEntity<?> getPlayerData(HttpServletRequest request, @PathVariable String username){
        return profileService.getPlayerData(username, request);
    }

    @GetMapping("/games/{username}")
    public ResponseEntity<?> getPlayerGames(HttpServletRequest request, @PathVariable String username,
        @RequestParam(defaultValue="0", required=false) @Min(0) @Max(10000) int pageNo,
        @RequestParam(defaultValue="10", required=false) @Min(1) @Max(100) int pageSize,
        @RequestParam(required=false, defaultValue="all") String sortByMode,
        @RequestParam(required=false, defaultValue="all") String sortByResult){
        return profileService.getPlayerGames(username, request, pageNo, pageSize, sortByMode, sortByResult);
    }

    @GetMapping("/friends/{username}")
    public ResponseEntity<?> getPlayerFriends(HttpServletRequest request, @PathVariable String username,
        @RequestParam(defaultValue="0", required=false) @Min(0) @Max(10000) int pageNo,
        @RequestParam(defaultValue="10", required=false) @Min(1) @Max(100) int pageSize){
        return profileService.getPlayerFriends(username, request, pageNo, pageSize);
    }

    @PostMapping("/settings/update-password")
    public ResponseEntity<?> updatePassword(HttpServletRequest request, @Valid @RequestBody UpdatePasswordRecord passwords ){
        return profileService.updatePassword(request, passwords.currentPassword(), passwords.password(), passwords.confirmPassword());
    }

    @PostMapping("/settings/update-twoFa")
    public ResponseEntity<?> updateTwoFa(HttpServletRequest request, @Valid @RequestBody TwoFaRecord twoFa ){
        return profileService.updateTwoFa(request, twoFa);
    }

    @GetMapping("/twoFa")
    public ResponseEntity<?> getTwoFaValue(HttpServletRequest request){
        return profileService.getTwoFaValue(request);
    }

    @GetMapping("/provider")
    public ResponseEntity<?> getProvider(HttpServletRequest request){
        return profileService.getProvider(request);
    }


    @GetMapping("/settings/profile-data")
    public ResponseEntity<?> getProfileData(HttpServletRequest request){
        return profileService.getProfileData(request);
    }

    @PostMapping("/settings/update-username")
    public ResponseEntity<?> updateUsername(HttpServletRequest request, @Valid @RequestBody ChangeUsernameRecord updateUsername){
        return profileService.updateUsername(request, updateUsername);
    }

    @PostMapping("/settings/oauth2-update-username")
    public ResponseEntity<?> updateUsername(HttpServletRequest request, @Valid @RequestBody NewUsernameRecord updateUsername){
        return profileService.oauth2UpdateUsername(request, updateUsername);
    }

    @PostMapping("/settings/update-bio")
    public ResponseEntity<?> updateBio(HttpServletRequest request, @Valid @RequestBody UpdateBioRecord bio){
        return profileService.updateBio(request, bio.bio());
    }

    @PostMapping("/settings/update-image")
    public ResponseEntity<?> updatePicture(HttpServletRequest request, @RequestParam("image") MultipartFile image) throws IOException{
        return profileService.updatePicture(request, image);
    }

    @GetMapping("/images/{username}") 
    public ResponseEntity<?> getPlayerImage(@PathVariable String username) throws IOException{
        return profileService.getPlayerImage(username);
    }

}
