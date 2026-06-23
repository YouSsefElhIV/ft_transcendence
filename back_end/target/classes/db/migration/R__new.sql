CREATE TABLE users
(
    user_id  bigserial   primary key,
    username    varchar(40) NOT NULL UNIQUE,
    email       varchar(70) NOT NULL UNIQUE,
    password    varchar(120) NOT NULL,
    email_verified boolean NOT NULL DEFAULT false
    -- refresh_token    varchar(100) NOT NULL  needed if i am gonna use refresh token revoking for log out.
    -- version big int NOT NULL   needed if i am gonna use the versioning method for log out for instatnt log out.
);

CREATE TABLE tokens
(
    jti UUID    primary key,
    user_id  bigint REFERENCES "users"(user_id) ON DELETE CASCADE,
    revoked boolean NOT NULL,
    created_at timestamp NOT NULL,
    expires_at timestamp NOT NULL
);

CREATE TABLE player
(
    player_id  bigint   primary key REFERENCES "users"(user_id) ON DELETE CASCADE,
    -- pfp         bytea DEFAULT 'something'...  to be config later
    username_last_update timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    joining_date timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    in_game     boolean NOT NULL DEFAULT false
    -- to_playe    boolean NOT NULL DEFAULT false
);

CREATE TABLE account_status
(
    account_id  bigint   primary key REFERENCES "users"(user_id) ON DELETE CASCADE,
    roles        varchar(10) NOT NULL DEFAULT 'USER' CHECK (roles IN ('USER', 'ADMIN'))
    --is_active   boolean,
    --is_suspended boolean DEFAULT false,
    --suspend_time timestamp,
    --is_banned       boolean DEFAULT false
);

CREATE TABLE elo
(
    player_id  bigint REFERENCES "player"(player_id) ON DELETE CASCADE,
    rating_type varchar(20) check (rating_type IN ('blitz', 'rapid', 'bullet')),
    rating_value bigint CHECK (rating_value > 0),
    -- elo_history integer[] NOT NULL,
    PRIMARY KEY (player_id, rating_type)
);

-- CREATE TABLE matchmaking
-- (
--     id BIGSERIAL PRIMARY KEY,
--     player_id   bigint UNIQUE,
--     elo int NOT NULL,
--     game_type varchar(20) check (game_type IN ('blitz', 'rapid', 'bullet')),
--     join_at TIMESTAMP DEFAULT NOW(),
--     status varchar(20) DEFAULT 'WAITING',
--     FOREIGN KEY(player_id) REFERENCES player(player_id) ON DELETE CASCADE
-- );

CREATE TABLE games
(
    game_id bigserial primary key,
    white_id bigint NOT NULL REFERENCES "users"(user_id) ON DELETE CASCADE,
    black_id bigint NOT NULL REFERENCES "users"(user_id) ON DELETE CASCADE,
    game_type varchar(20) NOT NULL check (game_type IN ('blitz', 'rapid', 'bullet')),
    time_stamp TIMESTAMP NOT NULL DEFAULT NOW(),
    result varchar(20) check (result IN ('black win', 'white win', 'draw', 'stalemate')),
    status varchar(20) CHECK(status IN ('WAITING','PLAYING','FINISHED')),
    uuid UUID NOT NULL DEFAULT gen_random_uuid()
);

CREATE TABLE moves
(
    move_id bigserial primary key,
    game_id bigint NOT NULL REFERENCES "games"(game_id) on DELETE CASCADE,
    move_number bigint NOT NULL,
    time_stamp  TIMESTAMP NOT NULL DEFAULT NOW(),
    move_value  varchar(20) NOT NULL,
    move_from   varchar(20) NOT NULL,
    move_to     varchar(20) NOT NULL
);

-- password for admins  = login%Password1234


INSERT INTO users (username, email, password, email_verified) VALUES ('YouSsefElhIV', 
'YouSsefElhIV@gmail.com', '$2a$10$aSE1K4154NesqURZzPXoFeKHzBVx8pLc4UeXQMSPD5U8hiAYfvdtG', true);
INSERT INTO player (player_id) VALUES (1);
INSERT INTO account_status (account_id, roles) VALUES (1, 'ADMIN');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'blitz', 2500);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'rapid', 2534);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'bullet', 2322);


INSERT INTO users (username, email, password, email_verified) VALUES ('Zkhourba', 
'Zkhourba@gmail.com', '$2a$10$sKGyI60iu4HSfkGyAZ2iMeNKMC1A8AoMMUFSX/PbBmxVLqDMkWu4C', true);
INSERT INTO player (player_id) VALUES (2);
INSERT INTO account_status (account_id, roles) VALUES (2, 'ADMIN');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'blitz', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'rapid', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'bullet', 9999);



INSERT INTO users (username, email, password, email_verified) VALUES ('zaissi', 
'zaissi@gmail.com', '$2a$10$KrddFLK0sBg87AZ1i1Fbne.MMSEu7Wkwuznmv8PLc.DjyxKAMSMRK', true);
INSERT INTO player (player_id) VALUES (3);
INSERT INTO account_status (account_id, roles) VALUES (3, 'ADMIN');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'blitz', 2664);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'rapid', 2033);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'bullet', 2839);


INSERT INTO users (username, email, password, email_verified) VALUES ('aouanni', 
'aouanni@gmail.com', '$2a$10$u7DhrJ0vXLg2W.AqE65fX.YG/5OLk13pe3KG9qBP0.E6XrwZSHwCG', true);
INSERT INTO player (player_id) VALUES (4);
INSERT INTO account_status (account_id, roles) VALUES (4, 'ADMIN');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (4, 'blitz', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (4, 'rapid', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (4, 'bullet', 9999);


INSERT INTO users (username, email, password, email_verified) VALUES ('admin', 
'admin@gmail.com', '$2a$10$lwzaQYpjnleYOyRGCohrOe0utts1VySPtdQPyBlPL36h8.rk/zQhK', true); --password = {admin123} without {}, for testing to be removed later
INSERT INTO player (player_id) VALUES (5);
INSERT INTO account_status (account_id) VALUES (5);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (5, 'blitz', 1);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (5, 'rapid', 1);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (5, 'bullet', 1);


INSERT INTO users (username, email, password) VALUES ('client19', 
'client19@gmail.com', '$2a$10$TRCRqJ/oNFLQSuHZuAXKGuqqc1Nyuy/gO2qX11pXn1uxRX.hbpX1.');--password = {client19123} without {}, for testing to be removed later
INSERT INTO player (player_id) VALUES (6);
INSERT INTO account_status (account_id, roles) VALUES (6, 'USER');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (6, 'blitz', 1500);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (6, 'rapid', 1600);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (6, 'bullet', 100);

INSERT INTO users (username, email, password) VALUES ('client20', 
'client20@gmail.com', '$2a$10$TRCRqJ/oNFLQSuHZuAXKGuqqc1Nyuy/gO2qX11pXn1uxRX.hbpX1.');--password = {client19123} without {}, for testing to be removed later
INSERT INTO player (player_id) VALUES (7);
INSERT INTO account_status (account_id, roles) VALUES (7, 'USER');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (7, 'blitz', 2030);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (7, 'rapid', 1345);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (7, 'bullet', 757);