package com.ft_chess.ft_trans.config;


import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.records.ForgotRecord;
import com.ft_chess.ft_trans.records.LoginRecord;
import com.ft_chess.ft_trans.records.OtpRecord;
import com.ft_chess.ft_trans.records.RegisterRecord;
import com.ft_chess.ft_trans.records.ResetPasswordRecord;
import com.ft_chess.ft_trans.records.SetupRecord;
import com.ft_chess.ft_trans.services.MyAuthenticationService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;


// * 100% open.
// ** 50% semi open jwt + setUp==true.
// *** 0% open jwt + setUp=true.



// in redis there are:....
//      register:email&&username        for the data.
//      resend:time                     time ofr the resend code.
//      attempts:count                  num of attempts on that otp code.
//      reseting:RESET_TOKEN            to make the reset token one time use, store it in redis and delete on first use OR expire.
//      register-verefication:email     store the email for registering otp.
//      forgot-verefication:email       store the email for forgot password otp verification.
//      oauth2-register:email           store the username, provider and pfp for OAuth2 name conflict case.

@AllArgsConstructor
@RestController
public class MyAuthentication {
    
    MyAuthenticationService myAuthenticationService;

    @GetMapping("/verify")
    public ResponseEntity<?> verifyPage(HttpServletRequest req){
        return myAuthenticationService.verifyPage(req);
    }

    @GetMapping("/register/otp-status")
    public ResponseEntity<?> registerOtpStatus(@Valid @RequestParam String email){
        return myAuthenticationService.otpStatus(email, "register-verification:");
    }

    @GetMapping("/forgot/otp-status")
    public ResponseEntity<?> forgotOtpStatus(@Valid @RequestParam String email){
        return myAuthenticationService.otpStatus(email, "forgot-verification:");
    }

    @PostMapping("/login") // *
    public ResponseEntity<?> login(@Valid @RequestBody LoginRecord req){
        return myAuthenticationService.login(req);
    }

    // check the data, store it in redis, generate otp, store it in redis, send it to the email
    @PostMapping("/register/generate-otp") // *
    public ResponseEntity<?> sendOtpCode(@Valid @RequestBody RegisterRecord req){
        return myAuthenticationService.sendOtpCode(req);
    }

    @PostMapping("/forgot/resend-otp")
    public ResponseEntity<?> forgotResendOtp(@Valid @RequestBody Map<String, String> data){
        return myAuthenticationService.resendOtp(data.get("username"), data.get("email"), "forgot-verification:");
    }

    @PostMapping("/register/resend-otp")
    public ResponseEntity<?> registerResendOtp(@Valid @RequestBody Map<String, String> data){
        return myAuthenticationService.resendOtp(data.get("username"), data.get("email"), "register-verification:");
    }

    @PostMapping("/refresh") // *
    public ResponseEntity<?> refreshToken(HttpServletRequest request){
        return myAuthenticationService.refreshToken(request);
    }

    @PostMapping("/register/verify-otp") // *
    public ResponseEntity<?> verifyOtpCode(@Valid @RequestBody OtpRecord req){
        return myAuthenticationService.verifyOtpCode(req, "register-verification:");
    }


    // set up the level of the user, cant use anything until he pass this page.
    @PostMapping("/register/setup") // **
    public ResponseEntity<Void> setup(@Valid @RequestBody SetupRecord req, HttpServletRequest request){
        myAuthenticationService.setup(req, request);
        return  ResponseEntity.noContent().build();
    }

    @PostMapping("/logout") // ***
    public ResponseEntity<?> logout(HttpServletRequest request){
        return myAuthenticationService.logout(request);
    }


    @PostMapping("/forgot") // ***
    public ResponseEntity<?> forgotPassword (@RequestBody ForgotRecord email){
        return myAuthenticationService.forgotPassword(email.email());
    }

    @PostMapping("/forgot/verify-otp") // ***
    public ResponseEntity<?> verifyOtp (@Valid @RequestBody OtpRecord req){
        return myAuthenticationService.verifyOtpCode(req, "forgot-verification:");
    }

    // this is the api for reseting the password, it would be protected by a jwt.
    @PostMapping("/reset") // ***
    public ResponseEntity<?> resetPassword (@RequestBody ResetPasswordRecord newPassword, HttpServletRequest request){
        return myAuthenticationService.resetPassword(request, newPassword);
    }

    @PostMapping("/oauth/register")
    public ResponseEntity<?> setOauthPassword (@RequestBody Map<String, String> data, HttpServletRequest request){
        System.out.println("got inside oauth/register\n\n");
        return myAuthenticationService.setOauthPassword(request, data.get("username"));
    }
}
