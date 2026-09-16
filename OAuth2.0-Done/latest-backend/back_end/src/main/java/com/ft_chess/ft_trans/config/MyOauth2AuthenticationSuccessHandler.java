package com.ft_chess.ft_trans.config;

import java.io.IOException;
import java.time.Duration;
import java.util.Date;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;

import com.ft_chess.ft_trans.entities.AccountStatus;
import com.ft_chess.ft_trans.entities.Player;
import com.ft_chess.ft_trans.entities.Tokens;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.AccountStatusRepo;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.TokenRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.AllArgsConstructor;


@Configuration
@AllArgsConstructor
public class MyOauth2AuthenticationSuccessHandler implements AuthenticationSuccessHandler{
    
    private final UserRepo userRepo;
    private final JwtUtils jwtUtils;
    private final TokenRepo tokenRepo;
    private final PlayerRepo playerRepo;
    private final AccountStatusRepo accountStatusRepo;
    private final RedisTemplate<String, String> template;


    private void generateTokens(Long userId, String username, HttpServletResponse response){

        String token = jwtUtils.generateToken(userId);
                    
        String refreshToken = jwtUtils.generateRefreshToken(username, false);
        Tokens refresh = new Tokens();
        refresh.setCreatedAt(jwtUtils.extractIssueDate(refreshToken));
        refresh.setExpiresAt(jwtUtils.extractExpireDate(refreshToken));
        refresh.setRevoked(false);
        refresh.setUserId(userId);
        refresh.setJti(UUID.fromString(jwtUtils.extractJti(refreshToken)));
        tokenRepo.save(refresh);
    
        ResponseCookie accessCookie = ResponseCookie.from("accessToken", token)
            .httpOnly(true)
            .secure(false)      // true in production (HTTPS)
            .path("/")
            .maxAge((jwtUtils.extractExpireDate(token).getTime() - System.currentTimeMillis()) / 1000)
            .sameSite("Lax")
            .build();
        ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", refreshToken)
            .httpOnly(true)
            .secure(false)      // true in production
            .path("/")
            .maxAge((jwtUtils.extractExpireDate(refreshToken).getTime() - System.currentTimeMillis()) / 1000)
            .sameSite("Lax")
            .build();
        response.addHeader(HttpHeaders.SET_COOKIE, accessCookie.toString());
        response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());
        response.setStatus(200);
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {

                OAuth2AuthenticationToken provider = (OAuth2AuthenticationToken) authentication;
                String email = null;
                if (provider.getAuthorizedClientRegistrationId().equals("google")){
                    // do intra setup BS
                    OidcUser oidc = (OidcUser) authentication.getPrincipal();
                    email = oidc.getEmail();
                    
                }else if (provider.getAuthorizedClientRegistrationId().equals("intra")){
                    // do google setup BS
                    OAuth2User oidc = (OAuth2User) authentication.getPrincipal();
                    email = oidc.getAttribute("email");
                }

                if (email == null){
                    response.sendError(400, "Provider not supported.");
                    return ;
                }

                Optional<Users> userExist = userRepo.getUsersByEmail(email);
                
                if (userExist.isPresent()){
                    System.out.println("logging in with oauth2.0...");
                    Users user = userExist.get();
                    
                    if (user.getOauthProvider().equals("2CHESS")){
                        // that means he does exist but not as Oauth2 but normal user, so redirect to /login and tell it in a 401 that this email already used
                        System.out.println("Ok then i need to redirect this user the email already used...\n\n\n\n");
                        // response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "This email is already used.");
                        response.sendRedirect("http://localhost:5173/login?error=email_used");
                        return ;
                    }

                    generateTokens(user.getUserId(), user.getUsername(), response);

                }else{
                    // 1- get the info i need. { email, username, provider's name, provider's sub, picture } PICTURE FOR LATER.             SO USE THE oidc.getGivenName() || oidc.getFullName()

                    // need to validate the name here to avoid conflict in usernames........
                    System.out.println("registering with oauth2.0...");
                    String username = null;
                    String image = null;

                    if (provider.getAuthorizedClientRegistrationId().equals("google")){
                        // do intra setup BS
                        OidcUser oidc = (OidcUser) authentication.getPrincipal();
                        username = oidc.getGivenName();
                        image = oidc.getPicture();
                        
                    }else if (provider.getAuthorizedClientRegistrationId().equals("intra")){
                        // do google setup BS
                        OAuth2User oidc = (OAuth2User) authentication.getPrincipal();
                        username = oidc.getAttribute("login");
                        Map<String, Object> m = oidc.getAttribute("image");
                        image = (String) m.get("link");
                    }
                    if (username == null || image == null){
                        System.out.println("OKKKKKKKK, username or image is nulllllll\n\n\n\n");
                        System.out.println("image == " + image + " and username == " + username);
                        response.sendError(400, "Provider not supported.");
                        return ;
                    }
                    if (userRepo.existsByUsername(username)){
                        // store the user in redis so i can continue later after being provided with the username.... then return.
                        String redisKey = "oauth2-register:" + email;

                        template.opsForHash().put(redisKey, "pfp", image);
                        template.opsForHash().put(redisKey, "provider", provider.getAuthorizedClientRegistrationId());
                        template.expire(redisKey, Duration.ofMinutes(10));

                        System.out.println("The profile from google is: " + image);

                        ResponseCookie key = ResponseCookie.from("oauth2Register", email)
                            .httpOnly(true)
                            .secure(false)      // true in production
                            .path("/")
                            .maxAge((Duration.ofMinutes(10))) // valid for 10 minutes.
                            .sameSite("Lax")
                            .build();
                        response.addHeader(HttpHeaders.SET_COOKIE, key.toString());
                        response.sendRedirect("http://localhost:5173/oauth2/register/");
                        return ;
                    }
                    Users user = new Users();
                    Player player = new Player();
                    AccountStatus accountStatus = new AccountStatus();

                    user.setEmail(email);
                    user.setUsername(username);
                    user.setOauthProvider(provider.getAuthorizedClientRegistrationId());
                    userRepo.save(user);

                    player.setPlayerId(user.getUserId());
                    player.setJoiningDate(new Date(System.currentTimeMillis()));
                    player.setUsernameLastUpdate(new Date(System.currentTimeMillis()));
                    playerRepo.save(player);

                    accountStatus.setAccountId(user.getUserId());
                    accountStatus.setSetup(false);
                    accountStatusRepo.save(accountStatus);
        
                    generateTokens(user.getUserId(), username, response);
                }
                response.sendRedirect("http://localhost:5173/home");

}
}




























// this is INTRA bullshit...


//     @Override
//     public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
//             Authentication authentication) throws IOException, ServletException {

//                 OAuth2User oidc = (OAuth2User) authentication.getPrincipal();
//                 OAuth2AuthenticationToken provider = (OAuth2AuthenticationToken) authentication;

//                 String email = oidc.getAttribute("email");
//                 Optional<Users> userExist = userRepo.getUsersByEmail(email);
                
//                 if (userExist.isPresent()){
//                     System.out.println("logging in with oauth2.0...");
//                     Users user = userExist.get();
                    
//                     if (user.getOauthProvider().equals("2CHESS")){
//                         // that means he does exist but not as Oauth2 but normal user, so redirect to /login and tell it in a 401 that this email already used
//                         System.out.println("Ok then i need to redirect this user the email already used...\n\n\n\n");
//                         // response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "This email is already used.");
//                         response.sendRedirect("http://localhost:5173/login?error=email_used");
//                         return ;
//                     }

//                     generateTokens(user.getUserId(), user.getUsername(), response);

//                 }else{
//                     // 1- get the info i need. { email, username, provider's name, provider's sub, picture } PICTURE FOR LATER.             SO USE THE oidc.getGivenName() || oidc.getFullName()

//                     // need to validate the name here to avoid conflict in usernames........
//                     System.out.println("registering with oauth2.0...");
//                     String username = oidc.getAttribute("login");

//                     if (userRepo.existsByUsername(username)){
//                         // store the user in redis so i can continue later after being provided with the username.... then return.
//                         String redisKey = "oauth2-register:" + email;

//                         Map<String, Object> m = oidc.getAttribute("image");
//                         String image = (String) m.get("link");

//                         template.opsForHash().put(redisKey, "pfp", image);
//                         template.opsForHash().put(redisKey, "provider", provider.getAuthorizedClientRegistrationId());
//                         template.expire(redisKey, Duration.ofMinutes(10));

//                         System.out.println("The profile from google is: " + image);

//                         ResponseCookie key = ResponseCookie.from("oauth2Register", email)
//                             .httpOnly(true)
//                             .secure(false)      // true in production
//                             .path("/")
//                             .maxAge((Duration.ofMinutes(10))) // valid for 10 minutes.
//                             .sameSite("Lax")
//                             .build();
//                         response.addHeader(HttpHeaders.SET_COOKIE, key.toString());
//                         response.sendRedirect("http://localhost:5173/oauth2/register/");
//                         return ;
//                     // 2- validate that data, if there is a user with that username ... { let him give me new one || just assign random shit Guest856456 }, but has some risk, the random might exist as well.
//                     // 3- generate and return the tokens, then the process would be same as a normal user.
//                     }
//                     Users user = new Users();
//                     Player player = new Player();
//                     AccountStatus accountStatus = new AccountStatus();

//                     user.setEmail(email);
//                     user.setUsername(username);
//                     // user.setPassword(passwordEncoder.encode(password));   no need to set the password
//                     user.setOauthProvider(provider.getAuthorizedClientRegistrationId());
//                     userRepo.save(user);

//                     player.setPlayerId(user.getUserId());
//                     player.setJoiningDate(new Date(System.currentTimeMillis()));
//                     player.setUsernameLastUpdate(new Date(System.currentTimeMillis()));
//                     playerRepo.save(player);

//                     accountStatus.setAccountId(user.getUserId());
//                     accountStatus.setSetup(false);
//                     accountStatusRepo.save(accountStatus);
        
//                     generateTokens(user.getUserId(), username, response);
//                 }
//                 response.sendRedirect("http://localhost:5173/home");

// }
// }
