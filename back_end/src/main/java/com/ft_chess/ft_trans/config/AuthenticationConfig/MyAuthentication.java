package com.ft_chess.ft_trans.config.AuthenticationConfig;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ft_chess.ft_trans.records.ForgotRecord;
import com.ft_chess.ft_trans.records.ForgotResendOtpRecord;
import com.ft_chess.ft_trans.records.LoginRecord;
import com.ft_chess.ft_trans.records.NewUsernameRecord;
import com.ft_chess.ft_trans.records.OtpRecord;
import com.ft_chess.ft_trans.records.RegisterRecord;
import com.ft_chess.ft_trans.records.RegisterResendOtpRecord;
import com.ft_chess.ft_trans.records.ResetPasswordRecord;
import com.ft_chess.ft_trans.records.SetupRecord;
import com.ft_chess.ft_trans.records.TwoFaOtpRecord;
import com.ft_chess.ft_trans.services.MyAuthenticationService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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

@AllArgsConstructor
@RestController
@Validated 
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

    @PostMapping("/forgot") // ***
    public ResponseEntity<?> forgotPassword (@RequestBody ForgotRecord email){
        return myAuthenticationService.forgotPassword(email.email());
    }

    @PostMapping("/forgot/resend-otp")
    public ResponseEntity<?> forgotResendOtp(@Valid @RequestBody ForgotResendOtpRecord req){
        return myAuthenticationService.resendOtp("", req.email(), "forgot-verification:");
    }

    @PostMapping("/register/resend-otp")
    public ResponseEntity<?> registerResendOtp(@Valid @RequestBody RegisterResendOtpRecord req){
        return myAuthenticationService.resendOtp(req.username(), req.email(), "register-verification:");
    }

    @PostMapping("/refresh") // *
    public ResponseEntity<?> refreshToken(HttpServletRequest request){
        return myAuthenticationService.refreshToken(request);
    }

    @PostMapping("/register/verify-otp") // *
    public ResponseEntity<?> registerVerifyOtp(@Valid @RequestBody OtpRecord req){
        return myAuthenticationService.verifyOtpCode(req, "register-verification:");
    }

    @PostMapping("/forgot/verify-otp") // ***
    public ResponseEntity<?> forgotVerifyOtp (@Valid @RequestBody OtpRecord req){
        return myAuthenticationService.verifyOtpCode(req, "forgot-verification:");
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

    // this is the api for reseting the password, it would be protected by a jwt.
    @PostMapping("/reset") // ***
    public ResponseEntity<?> resetPassword (@RequestBody ResetPasswordRecord newPassword, HttpServletRequest request){
        return myAuthenticationService.resetPassword(request, newPassword);
    }

    @PostMapping("/oauth/register")
    public ResponseEntity<?> setOauthPassword (@RequestBody NewUsernameRecord req, HttpServletRequest request){
        return myAuthenticationService.setOauthPassword(request, req.username());
    }

    // @PostMapping("/login/generate-otp") // *
    // public ResponseEntity<?> sendOtpCode2Fa(HttpServletRequest request){
    //     return myAuthenticationService.sendOtpCode2Fa(request);
    // }

    @PostMapping("/login/verify-otp") // *
    public ResponseEntity<?> verifyOtpCode2Fa(@Valid @RequestBody TwoFaOtpRecord req, HttpServletRequest request){
        return myAuthenticationService.verifyOtpCode2Fa(req, request);
    }

    @PostMapping("/login/resend-otp") // *
    public ResponseEntity<?> resendOtpCode(HttpServletRequest request){
        return myAuthenticationService.resendOtpCode(request);
    }

    @GetMapping("/login/otp-status") // *
    public ResponseEntity<?> twoFaotpStatus(HttpServletRequest request){
        return myAuthenticationService.twoFaotpStatus(request);
    }

    @GetMapping("/get-users")
    public ResponseEntity<?> getUsers(@RequestParam(defaultValue="0", required=false) @Min(0) @Max(10000) int pageNo, @RequestParam(defaultValue="20", required=false) @Min(0) @Max(10000) int pageSize,
                                        @RequestParam(required=false, defaultValue="rapid") String sortBy, @RequestParam(required=false) String searchFor){
        return myAuthenticationService.getUsers(pageNo, pageSize, sortBy, searchFor);
    }

}
