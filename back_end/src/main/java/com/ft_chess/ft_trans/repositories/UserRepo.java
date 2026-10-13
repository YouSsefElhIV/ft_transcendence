package com.ft_chess.ft_trans.repositories;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.repository.query.Param;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.records.UserRecord;




public interface UserRepo extends JpaRepository<Users, Long>{

    Optional<Users> getUsersByUsername(String username);

    boolean existsByEmail(String email);

    boolean existsByUsername(String username);

    Optional<Users> getUsersByUserId(Long userId);

    Users findFirstByUsername(String username);

    Users findFirstByUserId(Long userId);

    Optional<Users> getUsersByEmail(String email);

    @Query("""
        select u.username, u.email, u.oauthProvider, u.image, u.role, p.joiningDate, a.isSetup, a.isBanned,
        a.suspendTime, MAX(CASE when e.key.ratingType='rapid' then e.ratingValue END) AS rapidElo, MAX(CASE when e.key.ratingType='blitz' then e.ratingValue END) AS blitzElo,
        MAX(CASE when e.key.ratingType='bullet' then e.ratingValue END) AS bulletElo from Users u JOIN Player p on u.userId=p.playerId JOIN AccountStatus a on u.userId=a.accountId JOIN Elo e on u.userId=e.key.playerId
        GROUP BY u.username, u.email, u.oauthProvider, u.image, u.role, p.joiningDate, a.isSetup, a.isBanned, a.suspendTime
    """)
    Page<UserRecord> findAllUsers(Pageable userPage);

    @Query("""
        select u.username, u.email, u.oauthProvider, u.image, u.role, p.joiningDate, a.isSetup, a.isBanned,
        a.suspendTime, MAX(CASE when e.key.ratingType='rapid' then e.ratingValue END) AS rapidElo, MAX(CASE when e.key.ratingType='blitz' then e.ratingValue END) AS blitzElo,
        MAX(CASE when e.key.ratingType='bullet' then e.ratingValue END) AS bulletElo from Users u JOIN Player p on u.userId=p.playerId JOIN AccountStatus a on u.userId=a.accountId JOIN Elo e on u.userId=e.key.playerId where u.username LIKE CONCAT('%', :username, '%')
        GROUP BY u.username, u.email, u.oauthProvider, u.image, u.role, p.joiningDate, a.isSetup, a.isBanned, a.suspendTime
    """)
    Page<UserRecord> findUser(@Param("username") String searchFor, Pageable userPage);
}
