package com.ft_chess.ft_trans.config.AuthenticationConfig;

import java.util.function.Supplier;

import org.springframework.security.authorization.AuthorizationDecision;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.access.intercept.RequestAuthorizationContext;
import org.springframework.stereotype.Component;

import com.ft_chess.ft_trans.entities.AccountStatus;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.AccountStatusRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import lombok.AllArgsConstructor;

@Component
@AllArgsConstructor
public class SetUpAuthorization{

    private final AccountStatusRepo accountStatusRepo;
    private final UserRepo userRepo;

    // the case of /setup api.  api + setup == false.
    public AuthorizationDecision noSetup(Supplier<Authentication> authentication, RequestAuthorizationContext context) {

        Authentication auth = authentication.get();
        if (auth.getAuthorities().stream().anyMatch( match -> match.getAuthority().equals("RESET_AUTHORITY") || match.getAuthority().equals("2FA_AUTHORITY")))
            return new AuthorizationDecision(false);

        String username = auth.getName();
        Users user = userRepo.getUsersByUsername(username).orElseThrow(() -> new UsernameNotFoundException("Username not found"));

        AccountStatus acc = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow(() -> new UsernameNotFoundException("User not found"));
        boolean isSetUp = acc.isSetup();

        return new AuthorizationDecision(!isSetUp);
    }

    //every other api that needs jwt + setup == true.
    public AuthorizationDecision setup(Supplier<Authentication> authentication, RequestAuthorizationContext context) {

        Authentication auth = authentication.get();
        
        if (auth.getAuthorities().stream().anyMatch( match -> match.getAuthority().equals("RESET_AUTHORITY") || match.getAuthority().equals("2FA_AUTHORITY")))
            return new AuthorizationDecision(false);

        String username = auth.getName();
        Users user = userRepo.getUsersByUsername(username).orElseThrow(() -> new UsernameNotFoundException("Username not found"));
    
        AccountStatus acc = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow(() -> new UsernameNotFoundException("User not found"));
        boolean isSetUp = acc.isSetup();

        return new AuthorizationDecision(isSetUp);
    }

}
