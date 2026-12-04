package com.ft_chess.ft_trans.services;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpHeaders;

import java.security.SecureRandom;
import java.time.Duration;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.ott.InvalidOneTimeTokenException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.ft_chess.ft_trans.config.AuthenticationConfig.JwtUtils;
import com.ft_chess.ft_trans.entities.AccountStatus;
import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.entities.EloPrivateKey;
import com.ft_chess.ft_trans.entities.Player;
import com.ft_chess.ft_trans.entities.Tokens;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.records.LoginRecord;
import com.ft_chess.ft_trans.records.OtpRecord;
import com.ft_chess.ft_trans.records.PlayerRecord;
import com.ft_chess.ft_trans.records.RegisterRecord;
import com.ft_chess.ft_trans.records.ResetPasswordRecord;
import com.ft_chess.ft_trans.records.SetupRecord;
import com.ft_chess.ft_trans.records.TwoFaOtpRecord;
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
    private final RedisTemplate<String, String> template;
    private final JavaMailSender mail; 


    public ResponseEntity<?> login(LoginRecord req){

        try{
            Authentication auth = authManager.authenticate(new UsernamePasswordAuthenticationToken(req.email().toLowerCase(), req.password()));
            final MyUserDetails userDetails = (MyUserDetails) auth.getPrincipal();
            Users user = userRepo.getUsersByEmail(userDetails.getUsername()).orElseThrow( () -> new UsernameNotFoundException("User not found"));

            if (!user.getOauthProvider().equals("2CHESS"))
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("wrong username or password");

            if (user.isTwoFa() == true){

                String token = jwtUtils.generate2FaToken(user.getUserId());
                ResponseCookie twoFaCookie = ResponseCookie.from("2faToken", token)
                    .httpOnly(true)
                    .secure(true)      // true in production (HTTPS)
                    .path("/")
                    .maxAge((jwtUtils.extractExpireDate(token).getTime() - System.currentTimeMillis()) / 1000)
                    .sameSite("Lax")
                    .build();

                    if (generate2FaOtpCode(user.getUsername(), user.getEmail()) == false)
                        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body("Unable to send verification email. Please try again.");
                    String redisKey = "2fa-verification:" + user.getEmail();

                return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, twoFaCookie.toString())
                    .body( Map.of( "otpExpiration", template.getExpire(redisKey, TimeUnit.SECONDS), // REMOVE COMONNET seems correct
                        "resendTimer", template.getExpire("resend:" + redisKey)) );
            }
            else{
                String token = jwtUtils.generateToken(user.getUserId());
                String refreshToken = jwtUtils.generateRefreshToken(user.getUserId());
        
                Tokens refresh = new Tokens();
                refresh.setCreatedAt(jwtUtils.extractIssueDate(refreshToken));
                refresh.setExpiresAt(jwtUtils.extractExpireDate(refreshToken));
                refresh.setRevoked(false);
                refresh.setUserId(user.getUserId());
                refresh.setJti(UUID.fromString(jwtUtils.extractJti(refreshToken)));
                tokenRepo.save(refresh);
                
        
            ResponseCookie accessCookie = ResponseCookie.from("accessToken", token)
                    .httpOnly(true)
                    .secure(true)      // true in production (HTTPS)
                    .path("/")
                    .maxAge((jwtUtils.extractExpireDate(token).getTime() - System.currentTimeMillis()) / 1000)
                    .sameSite("Lax")
                    .build();
        
            ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", refreshToken)
                    .httpOnly(true)
                    .secure(true)      // true in production
                    .path("/")
                    .maxAge((jwtUtils.extractExpireDate(refreshToken).getTime() - System.currentTimeMillis()) / 1000)
                    .sameSite("Lax")
                    .build();
        
                return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
                    .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
                    .body(Map.of("message", "Login successful"));
            }
        }catch(BadCredentialsException e){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Bad credentials");
        }catch(LockedException e){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("You are suspended");
        }catch(DisabledException e){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("You are banned");
        }
    }

    // generate code + store it in redis + send it to the email.
    private boolean generateOtpCode(String username, String email){
        SecureRandom rand = new SecureRandom();
        int otpCode = 100000 + rand.nextInt(900000);
        
        String redisKey = "register-verification:" + email;
        template.opsForValue().getAndDelete(redisKey);
        template.opsForValue().getAndDelete("attempts:" + redisKey);

        // now i need to store it in redis so i can later compair it.

        template.opsForValue().set(redisKey, passwordEncoder.encode(String.valueOf(otpCode)), Duration.ofMinutes(3));
        template.opsForValue().set("attempts:" + redisKey, String.valueOf(0), Duration.ofMinutes(3));
        template.opsForValue().set("resend:" + redisKey, String.valueOf(0), Duration.ofMinutes(3));

        // now i need ot send it to the email.
        try{
            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom("2chess.support@gmail.com");
            message.setTo(email);
            message.setSubject("Please verify your account");
            message.setText("Hello " + username + "\nWelcome! To ensure the safety and security of your account, we need to verify your email address.\n\nHere's your code (OTP):"
            + otpCode + "\n\nThis code will expire within 3 minute sof receiving this email to complete your registering, please make sure to enter it in time, if you fail to do so no worries, you can just request for another code.\n" + 
            "\nThank you for your cooperation and welcome to 2Chess.\n" + "\n2Chess support\n");

            mail.send(message);

        }catch(Exception e){
            System.out.println(e);
            template.opsForValue().getAndDelete(redisKey);
            template.opsForValue().getAndDelete("attempts:" + redisKey);
            template.opsForValue().getAndDelete("resend:" + redisKey);
            return false;
        }
        return true;
    }

    public ResponseEntity<?> sendOtpCode(RegisterRecord req) {

        String email = req.email().trim().toLowerCase(Locale.ROOT);

        if (userRepo.existsByUsernameIgnoreCase(req.username()))
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already used");
        if (userRepo.existsByEmailIgnoreCase(email))
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Email already used");
        if (!req.password().equals(req.confirmPassword()))
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Passwords does not match");
        if (req.accept() == false)
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Please accept the term of user");

        if (generateOtpCode(req.username(), email) == false)
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body("Unable to send verification email. Please try again.");
        
        String redisKey = "register:" + email; 
        template.opsForHash().put(redisKey, "username", req.username());
        template.opsForHash().put(redisKey, "password", passwordEncoder.encode(req.password()));
        
        template.expire(redisKey, Duration.ofHours(12));

        return ResponseEntity.status(HttpStatus.OK).body(Map.of("otpExpiration", template.getExpire("register-verification:" + email, TimeUnit.SECONDS)));
    }

    public ResponseEntity<?> verifyOtpCode(OtpRecord req, String type){

        String email = req.email().trim().toLowerCase(Locale.ROOT);

        String redisKey = type + email;

        String otp = template.opsForValue().get(redisKey);

        if (otp == null)
            return ResponseEntity.badRequest().body("Invalid/expired otp");
        else if (passwordEncoder.matches(String.valueOf(req.code()), otp)){
            template.opsForValue().getAndDelete(redisKey);
            template.opsForValue().getAndDelete("attempts:" + redisKey);
            if (type.equals("register-verification:"))
                return register(req);
            else if (type.equals("forgot-verification:")){
                // get the user id from the email to give to to the gen token method.
                Users user = userRepo.getUsersByEmail(email).orElseThrow(() -> new UsernameNotFoundException("User does not exist"));
                
                // generate the jwt, store it in redis with a ttl to make it one time use, then return it.
                String resetToken = jwtUtils.generateResetToken(user.getUserId());

                // store the token in redis with a 3 min ttl and a var for boolean used. (later rn test if the token is good).
                String resetRedisKey = "reseting:" + resetToken;
                template.opsForValue().set(resetRedisKey, "valid", Duration.ofMillis(jwtUtils.extractExpireDate(resetToken).getTime() - new Date().getTime()));

                // make a cookie and return it.
                ResponseCookie resetCookie = ResponseCookie.from("resetToken", resetToken)
                        .httpOnly(true)
                        .secure(true)      // true in production (HTTPS)
                        .path("/")
                        .maxAge((jwtUtils.extractExpireDate(resetToken).getTime() - System.currentTimeMillis()) / 1000)
                        .sameSite("Lax")
                        .build();
                return ResponseEntity.status(HttpStatus.OK)
                .header(HttpHeaders.SET_COOKIE, resetCookie.toString())
                .body(Map.of("message", "token generated successfully"));
            }
        }
        else if (!passwordEncoder.matches(String.valueOf(req.code()), otp)){
            Long attempts = template.opsForValue().increment("attempts:" + redisKey);

            if (attempts > 3){
                template.opsForValue().getAndDelete(redisKey);
                template.opsForValue().getAndDelete("attempts:" + redisKey);
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Too many attempt");
            }
        }

        return ResponseEntity.badRequest().body("Invalid/expired otp");
    }

    public ResponseEntity<?> resendOtp(String username, String email, String type) {

        String redisKey = null;

        email = email.trim().toLowerCase(Locale.ROOT);

        if (type.equals("register-verification:") && !template.hasKey(type + email))
            return ResponseEntity.badRequest().body("No pending registration");

        if (type.equals("register-verification:")){
            if (userRepo.existsByUsernameIgnoreCase(username))
                return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already used");
            if (userRepo.existsByEmailIgnoreCase(email))
                return ResponseEntity.status(HttpStatus.CONFLICT).body("Email already used");
        }

        redisKey = type + email;

        Long ttl = template.getExpire("resend:" + redisKey);

        if (ttl != null && ttl > 120)
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("You can't request for a new code yet.");
        if (type.equals("register-verification:") && generateOtpCode(username, email) == false)
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body("Unable to send verification email. Please try again.");
        else if (type.equals("forgot-verification:") && generateForgotOtpCode(email) == false)
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body("Unable to send verification email. Please try again.");

        return ResponseEntity.status(HttpStatus.OK).body(Map.of("otpExpiration", template.getExpire(redisKey, TimeUnit.SECONDS),
                                                                "resendTimer", template.getExpire("resend:" + redisKey)));
    }

    @Transactional
    public ResponseEntity<?> register(OtpRecord req){
        
        String email = req.email().trim().toLowerCase(Locale.ROOT);

        String redisKey = "register:" + email;
        String username = (String) template.opsForHash().get(redisKey, "username");
        // already hashed so no need to re hash it when storing it below...
        String password = (String) template.opsForHash().get(redisKey, "password");

        Users user = new Users();
        Player player = new Player();
        AccountStatus accountStatus = new AccountStatus();

        if (userRepo.existsByUsernameIgnoreCase(username))
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already used");
        

        if (userRepo.existsByEmailIgnoreCase(email))
            return ResponseEntity.status(HttpStatus.CONFLICT).body("email already used");

        user.setEmail(email);
        user.setUsername(username);
        user.setPassword(password);
        user.setOauthProvider("2CHESS");
        user.setImage("defaultImage.png");
        user.setTwoFa(false);
        user.setRole("USER");

        try {
            userRepo.saveAndFlush(user);
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username or email already used");
        }

        player.setPlayerId(user.getUserId());
        player.setJoiningDate(new Date(System.currentTimeMillis()));
        // player.setUsernameLastUpdate(new Date(System.currentTimeMillis()));
        playerRepo.save(player);

        accountStatus.setAccountId(user.getUserId());
        accountStatus.setSetup(false);
        accountStatus.setBanned(false);
        accountStatusRepo.save(accountStatus);
        
        String token = jwtUtils.generateToken(user.getUserId());
        String refreshToken = jwtUtils.generateRefreshToken(user.getUserId());

        Tokens refresh = new Tokens();
        refresh.setCreatedAt(jwtUtils.extractIssueDate(refreshToken));
        refresh.setExpiresAt(jwtUtils.extractExpireDate(refreshToken));
        refresh.setRevoked(false);
        refresh.setUserId(user.getUserId());
        refresh.setJti(UUID.fromString(jwtUtils.extractJti(refreshToken)));
        tokenRepo.save(refresh);
        

    ResponseCookie accessCookie = ResponseCookie.from("accessToken", token)
            .httpOnly(true)
            .secure(true)      // true in production (HTTPS)
            .path("/")
            .maxAge((jwtUtils.extractExpireDate(token).getTime() - System.currentTimeMillis()) / 1000)
            .sameSite("Lax")
            .build();

    ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", refreshToken)
            .httpOnly(true)
            .secure(true)      // true in production
            .path("/")
            .maxAge((jwtUtils.extractExpireDate(refreshToken).getTime() - System.currentTimeMillis()) / 1000)
            .sameSite("Lax")
            .build();

            template.delete(redisKey);

        return ResponseEntity.status(HttpStatus.CREATED)
            .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
            .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
            .body("User created successfully");
    }


    public void setup(SetupRecord req, HttpServletRequest request){

        Cookie[] cookies = request.getCookies();
        String accessCookie = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("accessToken")){
                    accessCookie = c.getValue();
                    break;
                }
            }
        }
        Long userId = jwtUtils.extractUserId(accessCookie);
        Users user = userRepo.getUsersByUserId(userId).orElseThrow(() -> new UsernameNotFoundException("Username not found"));

        Elo elo = new Elo();

        EloPrivateKey eloKey = new EloPrivateKey();
        AccountStatus accountStatus = accountStatusRepo.getReferenceById(user.getUserId());
        int value;


        if (req.level() == 2)
            value = 800;
        else if (req.level() == 3)
            value = 1300;
        else if (req.level() == 4)
            value = 1800;
        else
            value = 300;
        eloKey.setPlayerId(user.getUserId());
        eloKey.setRatingType("rapid");

        elo.setKey(eloKey);
        elo.setRatingValue(value);
        eloRepo.save(elo);
        
        eloKey.setRatingType("blitz");
        eloRepo.save(elo);
        
        eloKey.setRatingType("bullet");
        eloRepo.save(elo);
        
        accountStatus.setSetup(true);
        accountStatus.setBanned(false);
        accountStatusRepo.save(accountStatus);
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
            if (refreshToken != null && jwtUtils.validatRefreshToken(refreshToken)){
                Long userId = jwtUtils.extractUserId(refreshToken);
                Users user = userRepo.getUsersByUserId(userId).orElseThrow(() -> new UsernameNotFoundException("Username not found"));
                Tokens refresh = tokenRepo.getTokensByJti(UUID.fromString(jwtUtils.extractJti(refreshToken)))
                    .orElseThrow(() -> new InvalidOneTimeTokenException("Token does not exist"));
        
                if (refresh != null && user.getUserId().equals(refresh.getUserId()))
                {
                    refresh.setRevoked(true);
                    tokenRepo.save(refresh);
                }
            }
        }
        
        ResponseCookie accessCookie = ResponseCookie.from("accessToken", "")
        .httpOnly(true)
        .secure(true)      // true in production (HTTPS)
        .path("/")
        .maxAge(0)
        .sameSite("Lax")
        .build();

        ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", "")
        .httpOnly(true)
        .secure(true)      // true in production
        .path("/")
        .maxAge(0)
        .sameSite("Lax")
        .build();  

        return ResponseEntity.ok().headers( header -> {
            header.add(HttpHeaders.SET_COOKIE, accessCookie.toString());
            header.add(HttpHeaders.SET_COOKIE, refreshCookie.toString());
        }).body("Logout successful");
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
        AccountStatus acc = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if (acc.isBanned()){
            ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", "")
                .httpOnly(true)
                .secure(true)      // true in production
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).header(HttpHeaders.SET_COOKIE, refreshCookie.toString()).body("You cannot refresh the token, your account is banned");
        }   
        if (acc.getSuspendTime() != null && new Date().before(acc.getSuspendTime())){
            ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", "")
                .httpOnly(true)
                .secure(true)      // true in production
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).header(HttpHeaders.SET_COOKIE, refreshCookie.toString()).body("You cannot refresh the token, your account is suspended");
        }

        int check = tokenRepo.revokeIfnotRevoked(refresh.getJti());
        if (check == 0){
            throw new InvalidOneTimeTokenException("Invalid Token");
        }

        String token = jwtUtils.generateToken(user.getUserId());
        String refreshToken = jwtUtils.generateRefreshToken(user.getUserId());
        Tokens newRefresh = new Tokens();
        
        newRefresh.setCreatedAt(jwtUtils.extractIssueDate(refreshToken));
        newRefresh.setExpiresAt(jwtUtils.extractExpireDate(refreshToken));
        newRefresh.setUserId(user.getUserId());
        newRefresh.setJti(UUID.fromString(jwtUtils.extractJti(refreshToken)));
        newRefresh.setRevoked(false);
        tokenRepo.save(newRefresh);

    ResponseCookie accessCookie = ResponseCookie.from("accessToken", token)
            .httpOnly(true)
            .secure(true)      // true in production (HTTPS)
            .path("/")
            .maxAge((jwtUtils.extractExpireDate(token).getTime() - System.currentTimeMillis()) / 1000)
            .sameSite("Lax")
            .build();

    ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", refreshToken)
            .httpOnly(true)
            .secure(true)      // true in production
            .path("/")
            .maxAge((jwtUtils.extractExpireDate(refreshToken).getTime() - System.currentTimeMillis()) / 1000)
            .sameSite("Lax")
            .build();

        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
            .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
            .body(Map.of("message", "Tokens have been refreshed."));
    }

    private boolean twoFaStatus(HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();
        String twoFaToken = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("2faToken")){
                    twoFaToken = c.getValue();
                    break;
                }
            }
            if (twoFaToken != null && jwtUtils.validat2FaToken(twoFaToken)){
                return true;
            }
        }
        return false;
    }

    public ResponseEntity<?> verifyPage(HttpServletRequest req) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        Users user = userRepo.getUsersByEmail(email).orElseThrow(() -> new UsernameNotFoundException("User not found"));
        AccountStatus acc = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if (acc.isBanned() || ( acc.getSuspendTime() != null && new Date().before(acc.getSuspendTime()) )){
            ResponseCookie accessCookie = ResponseCookie.from("accessToken", "")
                .httpOnly(true)
                .secure(true)      // true in production
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();
            ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", "")
                .httpOnly(true)
                .secure(true)      // true in production
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).header(HttpHeaders.SET_COOKIE, accessCookie.toString()).header(HttpHeaders.SET_COOKIE, refreshCookie.toString()).body("Unauthorized login attempt");
        }
        boolean isSetUp = acc.isSetup();
        
        boolean reseting = resetStatus(req);
        
        boolean twoFa = twoFaStatus(req);
        
        String userRole = user.getRole();
        
        
        Map<String, Object> res = new HashMap<>();
        res.put("authenticed", true);
        res.put("setup", isSetUp);
        res.put("reseting", reseting);
        res.put("twoFa", twoFa);
        res.put("role", userRole);
        res.put("username", user.getUsername());
        res.put("provider", user.getOauthProvider());

        return ResponseEntity.status(200).body(res);
    }

    public ResponseEntity<?> otpStatus( String email, String type ) {

        email = email.trim().toLowerCase(Locale.ROOT);
    
        String redisKey = type + email;

        return ResponseEntity.status(HttpStatus.OK)
            .body( Map.of( "otpExpiration", template.getExpire(redisKey, TimeUnit.SECONDS), 
                            "resendTimer", template.getExpire("resend:" + redisKey)) );
    }


    private boolean generateForgotOtpCode(String email){
        SecureRandom rand = new SecureRandom();
        int otpCode = 100000 + rand.nextInt(900000);

        String redisKey = "forgot-verification:" + email;
        template.opsForValue().getAndDelete(redisKey);
        template.opsForValue().getAndDelete("attempts:" + redisKey);

        template.opsForValue().set(redisKey, passwordEncoder.encode(String.valueOf(otpCode)), Duration.ofMinutes(3));
        
        template.opsForValue().set("attempts:" + redisKey, String.valueOf(0), Duration.ofMinutes(3));
        template.opsForValue().set("resend:" + redisKey, String.valueOf(0), Duration.ofMinutes(3));

        // now i need ot send it to the email.
        try{
            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom("2chess.support@gmail.com");
            message.setTo(email);
            message.setSubject("Password Reset Verification Code");
            message.setText("Hello\nWe received a request to reset the password for your account.\n\nYour verification code is: "
                + otpCode + " This code woll expire in 3 minutes\nIf you did not request a password reset, please ignore this email. Your account will remain secure.\n\n" + 
                "For security reasons, please do not share this code with anyone.\n\nBest regards,\n\n2Chess support\n");

            mail.send(message);

        }catch(Exception e){
            System.out.println(e);
            template.opsForValue().getAndDelete(redisKey);
            template.opsForValue().getAndDelete("attempts:" + redisKey);
            template.opsForValue().getAndDelete("resend:" + redisKey);
            return false;
        }
        return true;
    }
    
    public ResponseEntity<?> forgotPassword(String email) {

        email = email.trim().toLowerCase(Locale.ROOT);
        if (!userRepo.existsByEmailIgnoreCase(email))
            return ResponseEntity.status(HttpStatus.OK).body("If the account exists, OTP will be sent to your email.");

        Users user = userRepo.getUsersByEmail(email).orElseThrow(() -> new UsernameNotFoundException("User does not exist."));
  
        if (!user.getOauthProvider().equals("2CHESS"))
            return ResponseEntity.status(HttpStatus.OK).body("If the account exists, OTP will be sent to your email.");

        if (generateForgotOtpCode(email) == false)
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body("Unable to send verification email. Please try again.");

        return ResponseEntity.status(HttpStatus.OK).body("If the account exists, OTP will be sent to your email");
    }

    @Transactional
    public ResponseEntity<?> resetPassword(HttpServletRequest request, ResetPasswordRecord newPassword) {

        Cookie[] cookies = request.getCookies();
        String resetToken = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("resetToken")){
                    resetToken = c.getValue();
                    break;
                }
            }
            if (resetToken != null){
                if (!newPassword.password().equals(newPassword.confirmPassword()))
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Paswords must match");
                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(resetToken)).orElseThrow(() -> new UsernameNotFoundException("User not found."));

                if (!user.getOauthProvider().equals("2CHESS")){
                    ResponseCookie resetCookie = ResponseCookie.from("resetToken", "")
                        .httpOnly(true)
                        .secure(true)      // true in production
                        .path("/")
                        .maxAge(0)
                        .sameSite("Lax")
                        .build();    

                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .header(HttpHeaders.SET_COOKIE, resetCookie.toString())
                        .body("We couldn't complete your password reset. Please try signing in using your available sign-in method.");
                }
                if (newPassword.password().equals(user.getUsername()) || newPassword.password().equals(user.getEmail()))
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid password");
                String redisKey = "reseting:" + resetToken;
                if (template.opsForValue().getAndDelete(redisKey) != null){
                    // need to revoke all the refresh tokens then set the new password and return tokens.
                    tokenRepo.revokeAllTokens(user.getUserId());
                    user.setPassword(passwordEncoder.encode(newPassword.password()));
                    userRepo.save(user);
                ResponseCookie resetCookie = ResponseCookie.from("resetToken", "")
                    .httpOnly(true)
                    .secure(true)      // true in production
                    .path("/")
                    .maxAge(0)
                    .sameSite("Lax")
                    .build();    
                return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, resetCookie.toString())
                    .body("Password has been updated");
                }

            }
        }

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid token");
    }

    private boolean resetStatus(HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();
        String resetToken = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("resetToken")){
                    resetToken = c.getValue();
                    break;
                }
            }
            if (resetToken != null){
                Long userId = jwtUtils.extractUserId(resetToken);
                userRepo.getUsersByUserId(userId).orElseThrow(() -> new UsernameNotFoundException("User not found"));
                
                // now use that email and jwt to check redis and see if that token has been used before or not
                String redisKey = "reseting:" + resetToken;
                
                if (template.opsForValue().get(redisKey) != null)
                    return true;
                // return false;
            }
        }
        return false;
    }

    @Transactional
    public ResponseEntity<?> setOauthPassword(HttpServletRequest request, String username) {

        Cookie[] cookies = request.getCookies();
        String uuidKey = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("oauth2Register")){
                    uuidKey = c.getValue();
                    break;
                }
            }

            if (uuidKey != null){
                String redisKey = "oauth2-register:" + uuidKey;

                String provider = (String) template.opsForHash().get(redisKey, "provider");
                String email = (String) template.opsForHash().get(redisKey, "email");

                if (uuidKey == null || provider == null || email == null) // the user in redis doesnt exist or expired, either way that session cookie is usless so just send 401 and even better remove that cookie.
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid request.");
                
                if (!userRepo.existsByUsernameIgnoreCase(username)){
                    Users user = new Users();
                    Player player = new Player();
                    AccountStatus accountStatus = new AccountStatus();
                    template.delete(redisKey);

                    user.setEmail(email);
                    user.setUsername(username);
                    user.setOauthProvider(provider);
                    user.setImage("defaultImage.png");
                    user.setTwoFa(false);
                    user.setRole("USER");
                    userRepo.save(user);

                    player.setPlayerId(user.getUserId());
                    player.setJoiningDate(new Date(System.currentTimeMillis()));
                    // player.setUsernameLastUpdate(new Date(System.currentTimeMillis()));
                    playerRepo.save(player);

                    accountStatus.setAccountId(user.getUserId());
                    accountStatus.setSetup(false);
                    accountStatus.setBanned(false);
                    accountStatusRepo.save(accountStatus);
                    String token = jwtUtils.generateToken(user.getUserId());
                    String refreshToken = jwtUtils.generateRefreshToken(user.getUserId());
            
                    Tokens refresh = new Tokens();
                    refresh.setCreatedAt(jwtUtils.extractIssueDate(refreshToken));
                    refresh.setExpiresAt(jwtUtils.extractExpireDate(refreshToken));
                    refresh.setRevoked(false);
                    refresh.setUserId(user.getUserId());
                    refresh.setJti(UUID.fromString(jwtUtils.extractJti(refreshToken)));
                    tokenRepo.save(refresh);
                    
            
                    ResponseCookie accessCookie = ResponseCookie.from("accessToken", token)
                            .httpOnly(true)
                            .secure(true)      // true in production (HTTPS)
                            .path("/")
                            .maxAge((jwtUtils.extractExpireDate(token).getTime() - System.currentTimeMillis()) / 1000)
                            .sameSite("Lax")
                            .build();
                
                    ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", refreshToken)
                            .httpOnly(true)
                            .secure(true)      // true in production
                            .path("/")
                            .maxAge((jwtUtils.extractExpireDate(refreshToken).getTime() - System.currentTimeMillis()) / 1000)
                            .sameSite("Lax")
                            .build();

                    ResponseCookie emailCookie = ResponseCookie.from("oauth2Register", "")
                            .httpOnly(true)
                            .secure(true)      // true in production
                            .path("/")
                            .maxAge(0)
                            .sameSite("Lax")
                            .build();

                    ResponseCookie sessionCookie = ResponseCookie.from("JSESSIONID", "")
                            .httpOnly(true)
                            .secure(true)      // true in production
                            .path("/")
                            .maxAge(0)
                            .sameSite("Lax")
                            .build();
            
                    return ResponseEntity.status(HttpStatus.OK)
                        .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
                        .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
                        .header(HttpHeaders.SET_COOKIE, emailCookie.toString())
                        .header(HttpHeaders.SET_COOKIE, sessionCookie.toString())
                        .body("User cretaed successfully.");
                }else{
                    return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already used.");
                }
            }
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid request.");
    }

    private boolean generate2FaOtpCode(String username, String email){
        SecureRandom rand = new SecureRandom();
        int otpCode = 100000 + rand.nextInt(900000);

        String redisKey = "2fa-verification:" + email;
        template.opsForValue().getAndDelete(redisKey);
        template.opsForValue().getAndDelete("attempts:" + redisKey);

        // now i need to store it in redis so i can later compair it.

        template.opsForValue().set(redisKey, passwordEncoder.encode(String.valueOf(otpCode)), Duration.ofMinutes(3));
        template.opsForValue().set("attempts:" + redisKey, String.valueOf(0), Duration.ofMinutes(3));
        template.opsForValue().set("resend:" + redisKey, String.valueOf(0), Duration.ofMinutes(3));



        try{
            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom("2chess.support@gmail.com");
            message.setTo(email);
            message.setSubject("Please verify to login");
            message.setText("Hello " + username + ",\n\n" +
                                    "We received a request to verify your identity for your 2Chess account.\n\n" +
                                    "Your verification code is:\n\n" +
                                    otpCode + "\n\n" +
                                    "This code will expire in 3 minutes. Please enter it promptly to complete the verification process.\n\n" +
                                    "If you did not request this code, you can safely ignore this email. " +
                                    "For your security, never share your verification code with anyone.\n\n" +
                                    "Thank you,\n" +
                                    "2Chess Support");

            mail.send(message);

        }catch(Exception e){
            System.out.println(e);
            template.opsForValue().getAndDelete(redisKey);
            template.opsForValue().getAndDelete("attempts:" + redisKey);
            template.opsForValue().getAndDelete("resend:" + redisKey);
            return false;
        }
        return true;
    }

    public ResponseEntity<?> sendOtpCode2Fa(HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("2faToken")){
                    token = c.getValue();
                    break;
                }
            }
            if (token != null){
                Users user = userRepo.getUsersByEmail(jwtUtils.extractEmail(token)).orElseThrow( () -> new UsernameNotFoundException("User not found."));

                if (user.isTwoFa() == false)
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid request");

                if (generate2FaOtpCode(user.getUsername(), user.getEmail()) == false)
                    return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body("Unable to send verification email. Please try again.");

                return ResponseEntity.status(HttpStatus.OK).body(Map.of("otpExpiration", template.getExpire("2fa-verification:" + user.getEmail(), TimeUnit.SECONDS)));
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized request");
    }

    public ResponseEntity<?> verifyOtpCode2Fa(TwoFaOtpRecord req, HttpServletRequest request) {


        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("2faToken")){
                    token = c.getValue();
                    break;
                }
            }
            if (token != null){
                Users user = userRepo.getUsersByEmail(jwtUtils.extractEmail(token)).orElseThrow( () -> new UsernameNotFoundException("User not found"));

                    String redisKey = "2fa-verification:" + user.getEmail();

                    String otp = template.opsForValue().get(redisKey);

                    
                    if (otp == null)
                        return ResponseEntity.badRequest().body("otp expired");
                    else if (passwordEncoder.matches(String.valueOf(req.code()), otp)){
                        template.opsForValue().getAndDelete(redisKey);
                        template.opsForValue().getAndDelete("attempts:" + redisKey);
                        // get the user id from the email to give to to the gen token method.
                        
                        // generate the jwt, store it in redis with a ttl to make it one time use, then return it.
                        String accessToken = jwtUtils.generateToken(user.getUserId());
                        String refreshToken = jwtUtils.generateRefreshToken(user.getUserId());

                        Tokens refresh = new Tokens();
                        refresh.setCreatedAt(jwtUtils.extractIssueDate(refreshToken));
                        refresh.setExpiresAt(jwtUtils.extractExpireDate(refreshToken));
                        refresh.setRevoked(false);
                        refresh.setUserId(user.getUserId());
                        refresh.setJti(UUID.fromString(jwtUtils.extractJti(refreshToken)));
                        tokenRepo.save(refresh);

                        // make a cookie and return it.
                        ResponseCookie accessCookie = ResponseCookie.from("accessToken", accessToken)
                                .httpOnly(true)
                                .secure(true)      // true in production (HTTPS)
                                .path("/")
                                .maxAge((jwtUtils.extractExpireDate(accessToken).getTime() - System.currentTimeMillis()) / 1000)
                                .sameSite("Lax")
                                .build();
                        ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", refreshToken)
                                .httpOnly(true)
                                .secure(true)      // true in production (HTTPS)
                                .path("/")
                                .maxAge((jwtUtils.extractExpireDate(refreshToken).getTime() - System.currentTimeMillis()) / 1000)
                                .sameSite("Lax")
                                .build();
                        ResponseCookie twoFaCookie = ResponseCookie.from("2faToken", "")
                                .httpOnly(true)
                                .secure(true)      // true in production (HTTPS)
                                .path("/")
                                .maxAge(0)
                                .sameSite("Lax")
                                .build();

                        boolean twoFa = user.isTwoFa();
                        AccountStatus acc = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow(() -> new UsernameNotFoundException("User not found"));
                        boolean isSetUp = acc.isSetup();

                        template.delete(redisKey);
                        return ResponseEntity.status(HttpStatus.OK)
                        .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
                        .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
                        .header(HttpHeaders.SET_COOKIE, twoFaCookie.toString())
                        .body(Map.of("setup", isSetUp, "twoFa", twoFa));
                    }
                    else if (!passwordEncoder.matches(String.valueOf(req.code()), otp)){
                        Long attempts = template.opsForValue().increment("attempts:" + redisKey);

                        if (attempts > 3){
                            template.opsForValue().getAndDelete(redisKey);
                            template.opsForValue().getAndDelete("attempts:" + redisKey);
                            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Too many attempt");
                        }else{
                            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("wrong otp code");
                        }
                    }
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized request");
    }

    public ResponseEntity<?> twoFaotpStatus(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("2faToken")){
                    token = c.getValue();
                    break;
                }
            }
            if (token != null){
                String redisKey = "2fa-verification:" + jwtUtils.extractEmail(token);

                return ResponseEntity.status(HttpStatus.OK)
                    .body( Map.of( "otpExpiration", template.getExpire(redisKey, TimeUnit.SECONDS), 
                                    "resendTimer", template.getExpire("resend:" + redisKey)) );
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized request");
    }

    public ResponseEntity<?> resendOtpCode(HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null){
            for (Cookie c: cookies){
                if (c.getName().equals("2faToken")){
                    token = c.getValue();
                    break;
                }
            }
            if (token != null){
                String redisKey = null;
                String email = jwtUtils.extractEmail(token);

                redisKey = "2fa-verification:" + email;

                if (!template.hasKey(redisKey))
                    return ResponseEntity.badRequest().body("No pending registration");
                
                Long ttl = template.getExpire("resend:" + redisKey);

                if (ttl != null && ttl > 120)
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("You can't request for a new code yet.");

                Users user = userRepo.getUsersByEmail(email).orElseThrow( () -> new UsernameNotFoundException("User not found"));

                if (generate2FaOtpCode(user.getUsername(), email) == false)
                    return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body("Unable to send verification email. Please try again.");

                return ResponseEntity.status(HttpStatus.OK).body(Map.of("otpExpiration", template.getExpire(redisKey, TimeUnit.SECONDS),
                                                                        "resendTimer", template.getExpire("resend:" + redisKey)));
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized request");
    }

    public ResponseEntity<?> getUsers(int pageNo, int pageSize, String sortBy, String searchFor) {

        if (!sortBy.equals("rapid") && !sortBy.equals("blitz") && !sortBy.equals("bullet"))
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid sortBy");
        Pageable userPage = PageRequest.of(pageNo, pageSize);
        if (searchFor != null && searchFor.length() > 0){
            searchFor = searchFor.replaceAll("%", "!%").replaceAll("_", "!_");
            Page<PlayerRecord> users = userRepo.findPlayer(searchFor, sortBy, userPage);

            return ResponseEntity.status(200).body(users);
        }

        Page<PlayerRecord> users = userRepo.findAllPlayers(sortBy, userPage);


        return ResponseEntity.status(200).body(users);
    }

}