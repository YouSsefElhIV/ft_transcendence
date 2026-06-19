package com.ft_chess.ft_trans.services;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.ft_chess.ft_trans.repositories.UserRepo;

import lombok.AllArgsConstructor;

@AllArgsConstructor
@Service
public class MyUserDetailsService implements UserDetailsService {

    private final UserRepo userRepo;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        var users = userRepo.getUsersByUsername(username);
        return users.map(MyUserDetails::new).orElseThrow(() -> new UsernameNotFoundException("Username was not found"));
    }
}
