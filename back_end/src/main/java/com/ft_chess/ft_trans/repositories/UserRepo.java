package com.ft_chess.ft_trans.repositories;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.repository.query.Param;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.records.FriendsRecord;
import com.ft_chess.ft_trans.records.GamesRecord;
import com.ft_chess.ft_trans.records.PlayerDataRecord;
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
        a on u.userId=a.accountId JOIN Elo e on u.userId=e.key.playerId where u.username LIKE CONCAT('%', :username, '%') ESCAPE '!'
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
    where players_found.username LIKE CONCAT('%', :username, '%') ESCAPE '!'
    ORDER BY players_found.elo DESC
    """, 
        countQuery = """
        SELECT COUNT(DISTINCT u.user_id)
        FROM users u
        JOIN elo e ON u.user_id = e.player_id
        WHERE u.username LIKE CONCAT('%', :username, '%') ESCAPE '!'
        """,
        nativeQuery=true)
    Page<PlayerRecord> findPlayer(@Param("username") String searchFor, @Param("ratingType") String ratingType, Pageable userPage);

    // here i need to get the isBanned and the suspend time and in the backend only return is baneed (true/false) isSuspended (true/false).
    @Query(value = """
            select u.username, u.image, p.joining_date, p.bio, a.is_banned, a.suspend_time,
            MAX(CASE when e.rating_type='rapid' then e.rating_value END) AS rapid,
            MAX(CASE when e.rating_type='blitz' then e.rating_value END) AS blitz,
            MAX(CASE when e.rating_type='bullet' then e.rating_value END) AS bullet,
            COUNT( DISTINCT g.game_id ) FILTER (WHERE (g.white_id=:userId AND g.result='white win') OR (g.black_id=:userId AND g.result='black win')) AS win,
            COUNT( DISTINCT g.game_id ) FILTER (WHERE (g.white_id=:userId AND g.result='black win') OR (g.black_id=:userId AND g.result='white win')) AS lost,
            COUNT( DISTINCT g.game_id ) FILTER (WHERE (g.white_id=:userId AND g.result='draw') OR (g.black_id=:userId AND g.result='draw')) AS draw,
            COUNT( DISTINCT g.game_id ) FILTER (WHERE g.white_id=:userId OR g.black_id=:userId) AS totalGamesPlayed,
            COUNT( DISTINCT f.id ) FILTER (WHERE ( f.sender_id=:userId OR f.reciever_id=:userId ) AND f.status='friends' ) AS totalFriends
            from users u
            JOIN account_status a ON u.user_id=a.account_id
            LEFT JOIN elo e ON u.user_id=e.player_id
            JOIN player p ON u.user_id=p.player_id
            LEFT JOIN games g ON (u.user_id=g.white_id OR u.user_id=black_id)
            LEFT JOIN friends f ON ((u.user_id=f.sender_id OR u.user_id=f.reciever_id) AND f.status='friends')
            WHERE u.username=:username
            GROUP BY u.username, u.image, p.joining_date, p.bio, a.is_banned, a.suspend_time
            """,
            nativeQuery=true)
    PlayerDataRecord getPlayerData(@Param("username") String username, @Param("userId") Long userId);

//    @Query(value = """
//             select game_id, g.white_id, g.black_id, g.result, g.game_type, g.time_stamp,
//             CASE WHEN g.white_id=:userId THEN 'black' ELSE 'white' END AS opponentColor,
//             CASE WHEN white_id=:userId THEN ( SELECT c.username from users c where user_id=black_id ) ELSE ( SELECT c.username from users c where user_id=white_id ) END AS opponentUsername,
//             CASE WHEN white_id=:userId THEN ( SELECT c.image from users c where user_id=black_id ) ELSE ( SELECT c.image from users c where user_id=white_id ) END AS opponentImage
//             CASE WHEN white_id=:userId THEN white_elo ELSE black_elo END AS playerElo
//             CASE WHEN white_id=:userId THEN black_elo ELSE white_elo END AS opponentElo
//             from games g
//             JOIN users u ON (g.white_id=u.user_id OR black_id=u.user_id)
//             WHERE (g.white_id=:userId OR g.black_id=:userId)
//             GROUP BY g.game_id, g.white_id, g.black_id, g.result, g.game_type, g.time_stamp
//             ORDER BY g.time_stamp DESC
//             """,
//             nativeQuery=true)
//     List<GamesRecord> getAllPlayerGames(Long userId);

   @Query(value = """
            select game_id, g.white_id, g.black_id, g.result, g.game_type, g.time_stamp,
            CASE WHEN g.white_id=:userId THEN 'black' ELSE 'white' END AS opponentColor,
            CASE WHEN white_id=:userId THEN ( SELECT c.username from users c where user_id=black_id ) ELSE ( SELECT c.username from users c where user_id=white_id ) END AS opponentUsername,
            CASE WHEN white_id=:userId THEN ( SELECT c.image from users c where user_id=black_id ) ELSE ( SELECT c.image from users c where user_id=white_id ) END AS opponentImage,
            CASE WHEN white_id=:userId THEN white_elo ELSE black_elo END AS playerElo,
            CASE WHEN white_id=:userId THEN black_elo ELSE white_elo END AS opponentElo
            from games g
            JOIN users u ON (g.white_id=u.user_id OR black_id=u.user_id)
            WHERE ((:gameResult='all' OR 
                ((g.white_id=:userId AND :gameResult='win' AND g.result='white win') OR (g.black_id=:userId AND :gameResult='win' AND g.result='black win')
                OR (g.white_id=:userId AND :gameResult='lost' AND g.result='black win') OR (g.black_id=:userId AND :gameResult='lost' AND g.result='white win')
                OR (g.white_id=:userId AND :gameResult='draw' AND g.result='draw') OR (g.black_id=:userId AND :gameResult='draw' AND g.result='draw')))
            AND (:gameMode='all' OR ((g.white_id=:userId OR g.black_id=:userId) AND :gameMode!='all' AND g.game_type=:gameMode)))
            GROUP BY g.game_id, g.white_id, g.black_id, g.result, g.game_type, g.time_stamp
            ORDER BY g.time_stamp DESC
            """,
            countQuery="""
                SELECT COUNT(*)
                FROM games g
                WHERE
                (
                    :gameResult = 'all'
                    OR
                    (
                        (g.white_id = :userId AND :gameResult = 'win' AND g.result = 'white win')
                        OR (g.black_id = :userId AND :gameResult = 'win' AND g.result = 'black win')

                        OR (g.white_id = :userId AND :gameResult = 'lost' AND g.result = 'black win')
                        OR (g.black_id = :userId AND :gameResult = 'lost' AND g.result = 'white win')

                        OR (g.white_id = :userId AND :gameResult = 'draw' AND g.result = 'draw')
                        OR (g.black_id = :userId AND :gameResult = 'draw' AND g.result = 'draw')
                    )
                )
                AND
                (
                    :gameMode = 'all'
                    OR
                    (
                        (g.white_id = :userId OR g.black_id = :userId)
                        AND g.game_type = :gameMode
                    )
                )
                    """,
            nativeQuery=true)
    Page<GamesRecord> getAllPlayersGameWithSorting(@Param("userId") Long userId, @Param("gameMode") String gameMode, @Param("gameResult") String gameResult, Pageable page );


    @Query("SELECT u.username FROM Users u WHERE u.username LIKE CONCAT(:search, '%')")
    List<String> SearchByUsername(@Param("search") String search);


   @Query(value = """
            select game_id, g.white_id, g.black_id, g.result, g.game_type, g.time_stamp,
            CASE WHEN g.white_id=:userId THEN 'black' ELSE 'white' END AS opponentColor,
            CASE WHEN white_id=:userId THEN ( SELECT c.username from users c where user_id=black_id ) ELSE ( SELECT c.username from users c where user_id=white_id ) END AS opponentUsername,
            CASE WHEN white_id=:userId THEN ( SELECT c.image from users c where user_id=black_id ) ELSE ( SELECT c.image from users c where user_id=white_id ) END AS opponentImage,
            CASE WHEN white_id=:userId THEN white_elo ELSE black_elo END AS playerElo,
            CASE WHEN white_id=:userId THEN black_elo ELSE white_elo END AS opponentElo
            from games g
            JOIN users u ON (g.white_id=u.user_id OR black_id=u.user_id)
            WHERE (g.white_id=:userId OR g.black_id=:userId)
            GROUP BY g.game_id, g.white_id, g.black_id, g.result, g.game_type, g.time_stamp
            ORDER BY g.time_stamp DESC
            LIMIT :totalGames
            """,
            nativeQuery=true)
    List<GamesRecord> getPlayerGames(@Param("userId") Long userId, @Param("totalGames") int totalGames);

//    @Query(value = """
//             select username, image,
//             MAX(CASE when e.rating_type='rapid' then e.rating_value END) AS rapidElo
//             from users u
//             JOIN elo e ON (u.user_id=e.player_id)
//             WHERE
//             ( 
//                 select user_id
//                 FROM friends f
//                 WHERE ( (f.sender_id=:userId OR f.reciever_id=:userId) AND f.status='friends' )
//             )
//             GROUP BY username, image, rapidElo
//             LIMIT :maxFriends
//             """,
//             nativeQuery=true)

   @Query(value = """
            select u.username, u.image,
            MAX(CASE WHEN e.rating_type='rapid' THEN e.rating_value END) AS rapidElo
            from friends f
            JOIN users u ON ( u.user_id= CASE WHEN f.sender_id=:userId THEN reciever_id ELSE sender_id END )
            JOIN elo e ON (u.user_id=e.player_id)
            WHERE (f.sender_id=:userId OR f.reciever_id=:userId) AND f.status='friends'
            GROUP BY username, image
            LIMIT :maxFriends
            """,
            nativeQuery=true)
    List<FriendsRecord> getPlayerFriends(@Param("userId") Long userId, @Param("maxFriends") int maxFriends);



   @Query(value = """
            select u.username, u.image,
            MAX(CASE WHEN e.rating_type='rapid' THEN e.rating_value END) AS rapidElo
            from friends f
            JOIN users u ON ( u.user_id= CASE WHEN f.sender_id=:userId THEN reciever_id ELSE sender_id END )
            JOIN elo e ON (u.user_id=e.player_id)
            WHERE (f.sender_id=:userId OR f.reciever_id=:userId) AND f.status='friends'
            GROUP BY username, image
            """,
            nativeQuery=true)
    Page<FriendsRecord> getPlayerAllFriends(Long userId, Pageable userPage);


   @Query(value = """
            select game_id, g.white_id, g.black_id, g.result, g.game_type, g.time_stamp,
            CASE WHEN g.white_id=:userId THEN 'black' ELSE 'white' END AS opponentColor,
            CASE WHEN white_id=:userId THEN ( SELECT c.username from users c where user_id=black_id ) ELSE ( SELECT c.username from users c where user_id=white_id ) END AS opponentUsername,
            CASE WHEN white_id=:userId THEN ( SELECT c.image from users c where user_id=black_id ) ELSE ( SELECT c.image from users c where user_id=white_id ) END AS opponentImage,
            CASE WHEN white_id=:userId THEN white_elo ELSE black_elo END AS playerElo,
            CASE WHEN white_id=:userId THEN black_elo ELSE white_elo END AS opponentElo
            from games g
            JOIN users u ON (g.white_id=u.user_id OR black_id=u.user_id)
            WHERE ( (g.white_id=:userId OR g.black_id=:userId) AND g.game_type=:gameMode)
            GROUP BY g.game_id, g.white_id, g.black_id, g.result, g.game_type, g.time_stamp
            ORDER BY g.time_stamp DESC
            LIMIT :totalGames
            """,
            nativeQuery=true)
    List<GamesRecord> getPlayerGamesByMode(Long userId, @Param("totalGames") int totalGames, @Param("gameMode") String gameMode);

}
