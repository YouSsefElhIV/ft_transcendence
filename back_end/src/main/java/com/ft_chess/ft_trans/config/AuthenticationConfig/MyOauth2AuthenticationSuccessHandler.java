package com.ft_chess.ft_trans.config.AuthenticationConfig;

import java.io.IOException;
import java.time.Duration;
import java.util.Date;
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
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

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
import jakarta.transaction.Transactional;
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


    private void generateTokens(Long userId, HttpServletResponse response){

        String token = jwtUtils.generateToken(userId);
                    
        String refreshToken = jwtUtils.generateRefreshToken(userId);
        Tokens refresh = new Tokens();
        refresh.setCreatedAt(jwtUtils.extractIssueDate(refreshToken));
        refresh.setExpiresAt(jwtUtils.extractExpireDate(refreshToken));
        refresh.setRevoked(false);
        refresh.setUserId(userId);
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
        response.addHeader(HttpHeaders.SET_COOKIE, accessCookie.toString());
        response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());
        response.setStatus(200);
    }

    private boolean validUsername(String value) {
        
        if (value == null || value.isEmpty())
            return false;
        if (value.length() < 3 || value.length() > 20)
            return false;

        if ( !(value.charAt(0) >= 'a' && value.charAt(0) <= 'z') && !(value.charAt(0) >= 'A' && value.charAt(0) <= 'Z'))
            return false; // start with letters only.

        // contains only letters, numbers, '-', '_'
        for (int i = 0; i < value.length(); i++){
            
            char c = value.charAt(i);
            if ( !(c >= 'a' && c <= 'z') && !(c >= 'A' && c <= 'Z')
                && !(c >= '0' && c <= '9')
                && c != '-' && c != '_')
                    return false;
        }

        if (value.equalsIgnoreCase("admin") || value.equalsIgnoreCase("support") || value.equalsIgnoreCase("root"))
            return false;

        return true;
    }

    @Transactional
    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {

                String frontendUrl = ServletUriComponentsBuilder
                                    .fromCurrentContextPath()
                                    .build()
                                    .toUriString();

                OAuth2AuthenticationToken provider = (OAuth2AuthenticationToken) authentication;
                String email = null;
                if (provider.getAuthorizedClientRegistrationId().equals("google")){
                    OidcUser oidc = (OidcUser) authentication.getPrincipal();
                    email = oidc.getEmail().trim().toLowerCase();
                    
                }else if (provider.getAuthorizedClientRegistrationId().equals("intra")){
                    OAuth2User oidc = (OAuth2User) authentication.getPrincipal();
                    email = oidc.getAttribute("email");
                }

                if (email == null){
                    response.sendError(400, "Provider not supported.");
                    return ;
                }

                Optional<Users> userExist = userRepo.getUsersByEmail(email);
                
                if (userExist.isPresent()){
                    Users user = userExist.get();

                 if (!provider.getAuthorizedClientRegistrationId().equals(user.getOauthProvider())){
                     response.sendRedirect(frontendUrl + "/login?error=email_used");
                     return ;
                 }

                    generateTokens(user.getUserId(), response);

                }else{
                    String username = null;

                    if (provider.getAuthorizedClientRegistrationId().equals("google")){
                        // do intra setup BS
                        OidcUser oidc = (OidcUser) authentication.getPrincipal();
                        username = oidc.getGivenName();
                        
                    }else if (provider.getAuthorizedClientRegistrationId().equals("intra")){
                        OAuth2User oidc = (OAuth2User) authentication.getPrincipal();
                        username = oidc.getAttribute("login");
                    }
                    if (username == null){
                        response.sendError(400, "Provider not supported.");
                        return ;
                    }
                    if (userRepo.existsByUsernameIgnoreCase(username) || !validUsername(username)){
                        UUID uuidKey = UUID.randomUUID();
                        String redisKey = "oauth2-register:" + uuidKey;

                        template.opsForHash().put(redisKey, "provider", provider.getAuthorizedClientRegistrationId());
                        template.opsForHash().put(redisKey, "email", email);
                        template.expire(redisKey, Duration.ofMinutes(10));

                        ResponseCookie key = ResponseCookie.from("oauth2Register", uuidKey.toString())
                            .httpOnly(true)
                            .secure(true)      // true in production
                            .path("/")
                            .maxAge((Duration.ofMinutes(10))) // valid for 10 minutes.
                            .sameSite("Lax")
                            .build();
                        response.addHeader(HttpHeaders.SET_COOKIE, key.toString());
                        response.sendRedirect(frontendUrl + "/oauth2/register/");
                        return ;
                    }
                    Users user = new Users();
                    Player player = new Player();
                    AccountStatus accountStatus = new AccountStatus();

                    user.setEmail(email);
                    user.setUsername(username);
                    user.setOauthProvider(provider.getAuthorizedClientRegistrationId());
                    user.setImage("defaultImage.png");
                    user.setTwoFa(false);
                    user.setRole("USER");
                    userRepo.save(user);

                    player.setPlayerId(user.getUserId());
                    player.setJoiningDate(new Date(System.currentTimeMillis()));
                    playerRepo.save(player);

                    accountStatus.setAccountId(user.getUserId());
                    accountStatus.setSetup(false);
                    accountStatus.setBanned(false);
                    accountStatusRepo.save(accountStatus);
        
                    generateTokens(user.getUserId(), response);
                }
                response.sendRedirect(frontendUrl + "/home");

}
}
