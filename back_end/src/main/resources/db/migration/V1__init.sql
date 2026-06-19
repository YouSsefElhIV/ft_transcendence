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

CREATE TABLE player
(
    player_id  bigint   primary key REFERENCES "users"(user_id) ON DELETE CASCADE,
    -- pfp         bytea DEFAULT 'something'...  to be config later
    username_last_update timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    joining_date timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tokens
(
    jti UUID    primary key,
    user_id  bigint REFERENCES "users"(user_id) ON DELETE CASCADE,
    revoked boolean NOT NULL,
    created_at timestamp NOT NULL,
    expires_at timestamp NOT NULL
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
    PRIMARY KEY (player_id, rating_type)
);

-- password for admins  = login%Password1234


INSERT INTO users (username, email, password, email_verified) VALUES ('YouSsefElhIV', 
'YouSsefElhIV@gmail.com', '$2a$10$aSE1K4154NesqURZzPXoFeKHzBVx8pLc4UeXQMSPD5U8hiAYfvdtG', true);
INSERT INTO player (player_id) VALUES (1);
INSERT INTO account_status (account_id, roles) VALUES (1, 'ADMIN');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'blitz', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'rapid', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'bullet', 9999);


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
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'blitz', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'rapid', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'bullet', 9999);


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