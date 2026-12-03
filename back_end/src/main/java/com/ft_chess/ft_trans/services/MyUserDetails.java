package com.ft_chess.ft_trans.services;

import java.util.Date;
import java.util.Collection;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import com.ft_chess.ft_trans.entities.AccountStatus;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.AccountStatusRepo;

import lombok.AllArgsConstructor;

@AllArgsConstructor
public class MyUserDetails implements UserDetails {
    
    private final Users user;
    private final AccountStatusRepo accountStatusRepo;
    
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(() -> ("ROLE_" + user.getRole()));
    }

    @Override
    public String getPassword() {
        return user.getPassword();
    }

    @Override
    public String getUsername() {
        return user.getEmail().toLowerCase();
    }

    public String getEmail() {
        return user.getEmail().toLowerCase();
    }

    @Override
    public boolean isAccountNonLocked(){ // here i will check {** Suspended **}
        AccountStatus account = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow( () -> new UsernameNotFoundException("User not found"));
        Date currDate = new Date();

        if (account.getSuspendTime() == null || currDate.after(account.getSuspendTime()) || currDate.equals(account.getSuspendTime()))
            return true;
        return false;
    }

    @Override
    public boolean isEnabled(){ // here i will check {** Banned **}
        AccountStatus account = accountStatusRepo.getAccountStatusByAccountId(user.getUserId()).orElseThrow( () -> new UsernameNotFoundException("User not found"));
        return !account.isBanned();
    }

}
