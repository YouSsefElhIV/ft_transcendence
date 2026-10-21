package com.ft_chess.ft_trans.repositories;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.repository.query.Param;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.records.PlayerRecord;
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
        MAX(CASE when e.key.ratingType='bullet' then e.ratingValue END) AS bulletElo from Users u JOIN Player p on u.userId=p.playerId JOIN AccountStatus 
        a on u.userId=a.accountId JOIN Elo e on u.userId=e.key.playerId where u.username LIKE CONCAT('%', :username, '%')
        GROUP BY u.username, u.email, u.oauthProvider, u.image, u.role, p.joiningDate, a.isSetup, a.isBanned, a.suspendTime
    """)
    Page<UserRecord> findUser(@Param("username") String searchFor, Pageable userPage);


    @Query(value="""
     SELECT
        u.username AS username,
        u.image AS image,
        MAX(CASE WHEN e.rating_type = :ratingType
                    THEN e.rating_value END) AS elo,
        ROW_NUMBER() OVER (
            ORDER BY MAX(CASE WHEN e.rating_type = :ratingType
                              THEN e.rating_value END) DESC
        ) AS rank
    FROM users u
    JOIN elo e ON u.user_id = e.player_id
    GROUP BY u.user_id, u.username, u.image
    ORDER BY elo DESC
    """, nativeQuery=true)
    Page<PlayerRecord> findAllPlayers(@Param("ratingType") String ratingType, Pageable userPage);

    @Query(value="""
     SELECT * from (
        SELECT u.username AS username,
        u.image AS image,
        MAX(CASE WHEN e.rating_type = :ratingType
                 THEN e.rating_value END) AS elo,
        ROW_NUMBER() OVER (
            ORDER BY MAX(CASE WHEN e.rating_type = :ratingType
                              THEN e.rating_value END) DESC
        ) AS rank
    FROM users u
    JOIN elo e ON u.user_id = e.player_id
    GROUP BY u.user_id, u.username, u.image ) players_found
    where players_found.username LIKE CONCAT('%', :username, '%')
    ORDER BY players_found.elo DESC
    """, 
        countQuery = """
        SELECT COUNT(DISTINCT u.user_id)
        FROM users u
        JOIN elo e ON u.user_id = e.player_id
        WHERE u.username LIKE CONCAT('%', :username, '%')
        """,
        nativeQuery=true)
    Page<PlayerRecord> findPlayer(@Param("username") String searchFor, @Param("ratingType") String ratingType, Pageable userPage);


    @Query("SELECT u.username FROM Users u WHERE u.username LIKE CONCAT(:search, '%')")
    List<String> SearchByUsername(@Param("search") String search);
}
