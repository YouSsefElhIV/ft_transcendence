package com.ft_chess.ft_trans.services;

import java.util.Optional;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.UserRepo;

import lombok.AllArgsConstructor;

@AllArgsConstructor
@Service
public class MyUserDetailsService implements UserDetailsService {

    private final UserRepo userRepo;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Optional<Users> users = userRepo.getUsersByUsername(username);
        return users.map(MyUserDetails::new).orElseThrow(() -> new UsernameNotFoundException("Username was not found"));
        // return users.map((u) -> new MyUserDetails(u)).orElseThrow(() -> new UsernameNotFoundException("Username was not found"));   same as the return above.
    }

    public UserDetails loadUserByUserId(Long userId) {
        Optional<Users> users = userRepo.getUsersByUserId(userId);
        return users.map(MyUserDetails::new).orElseThrow(() -> new UsernameNotFoundException("Username was not found"));
    }
}
