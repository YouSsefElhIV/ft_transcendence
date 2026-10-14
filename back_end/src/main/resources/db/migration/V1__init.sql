CREATE TABLE users
(
    user_id  bigserial   primary key,
    username    varchar(40) NOT NULL UNIQUE,
    email       varchar(70) NOT NULL UNIQUE,
    password    varchar(120) NOT NULL,
    image       TEXT NOT NULL DEFAULT 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg',
    email_verified boolean NOT NULL DEFAULT false
);

CREATE TABLE player
(
    player_id  bigint   primary key REFERENCES "users"(user_id) ON DELETE CASCADE,
    -- pfp         bytea DEFAULT 'something'...  to be config later
    username_last_update timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    joining_date timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
    -- games   FLOAT DEFAULT 0,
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
    roles        varchar(10) NOT NULL DEFAULT 'USER' CHECK (roles IN ('USER', 'ADMIN')),
    is_setup boolean DEFAULT false
    --is_active   boolean,
    --is_suspended boolean DEFAULT false,
    --suspend_time timestamp,
    --is_banned       boolean DEFAULT false
);

CREATE TABLE games
(
    game_id bigserial primary key,
    white_id bigint NOT NULL REFERENCES "users"(user_id) ON DELETE CASCADE,
    black_id bigint NOT NULL REFERENCES "users"(user_id) ON DELETE CASCADE,
    game_type varchar(20) NOT NULL check (game_type IN ('blitz', 'rapid', 'bullet')),
    time_stamp TIMESTAMP NOT NULL DEFAULT NOW(),
    result varchar(20) check (result IN ('black win', 'white win', 'draw', 'stalemate')),
    status varchar(20) CHECK(status IN ('WAITING','PLAYING','FINISHED')),
    reason varchar(20) CHECK(reason IN ('checkmate', 'time', 'resign')),
    message varchar(256) NOT NULL,
    whiteEx DOUBLE PRECISION NOT NULL, -- for calculat white elo when win los and draw
    blackEx DOUBLE PRECISION NOT NULL, -- for calculat black elo when win los and draw
    KFact INT NOT NULL DEFAULT 20
);

CREATE TABLE moves
(
    move_id bigserial primary key,
    game_id bigint NOT NULL REFERENCES "games"(game_id) on DELETE CASCADE,
    move_number bigint NOT NULL,
    time_stamp  TIMESTAMP NOT NULL DEFAULT NOW(),
    move_value  varchar(20) NOT NULL,
    move_from   varchar(20) NOT NULL,
    move_to     varchar(20) NOT NULL,
    player_id   bigint NOT NULL REFERENCES "users"(user_id) ON DELETE CASCADE,
    white_time  bigint NOT NULL,
    black_time  bigint NOT NULL,
    white_capture TEXT[],
    black_capture TEXT[],
    fen         TEXT NOT NULL,
    san         varchar(10) NOT NULL,
    uci         varchar(10) NOT NULL
);

CREATE TABLE elo
(
    player_id  bigint REFERENCES "player"(player_id) ON DELETE CASCADE,
    rating_type varchar(20) check (rating_type IN ('blitz', 'rapid', 'bullet')),
    rating_value bigint CHECK (rating_value > 0),
    PRIMARY KEY (player_id, rating_type)
);

CREATE TABLE game_setting
(
    player_id   bigint PRIMARY KEY REFERENCES "player"(player_id) ON DELETE CASCADE,
    auto_queen  BOOLEAN DEFAULT TRUE NOT NULL,
    pre_move    BOOLEAN DEFAULT TRUE NOT NULL,
    sound_effect BOOLEAN DEFAULT TRUE NOT NULL,
    legal_move BOOLEAN DEFAULT TRUE NOT NULL,
    animation   BOOLEAN DEFAULT FALSE NOT NULL
);

CREATE TABLE chat
(
    id          BIGSERIAL PRIMARY KEY,
    type        VARCHAR(20) CHECK (type IN ('game',  'friends', 'spectators')),
    room_id     BIGINT, -- it field by the id of type for example game id in game type and sepctitors type or friends id by friends type
    sender_id   BIGINT REFERENCES "player"(player_id) ON DELETE SET NULL, -- I need to see if is good to delete the houle chat if the user
    -- delete his acount
    receiver_id  BIGINT REFERENCES "player"(player_id) ON DELETE SET NULL, -- the same thing here !!!!
    time        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    message     VARCHAR(512)
);

-- password for admins  = login%Password1234


INSERT INTO users (username, email, password) VALUES ('YouSsefElhIV', 
'YouSsefElhIV@gmail.com', '$2a$10$aSE1K4154NesqURZzPXoFeKHzBVx8pLc4UeXQMSPD5U8hiAYfvdtG');
INSERT INTO player (player_id) VALUES (1);
INSERT INTO account_status (account_id, roles) VALUES (1, 'ADMIN');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'blitz', 2500);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'rapid', 2534);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'bullet', 2322);


INSERT INTO users (username, email, password) VALUES ('Zkhourba', 
'Zkhourba@gmail.com', '$2a$10$sKGyI60iu4HSfkGyAZ2iMeNKMC1A8AoMMUFSX/PbBmxVLqDMkWu4C');
INSERT INTO player (player_id) VALUES (2);
INSERT INTO account_status (account_id, roles) VALUES (2, 'ADMIN');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'blitz', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'rapid', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'bullet', 9999);


INSERT INTO users (username, email, password) VALUES ('zaissi', 
'***REMOVED***', '$2a$10$KrddFLK0sBg87AZ1i1Fbne.MMSEu7Wkwuznmv8PLc.DjyxKAMSMRK');
INSERT INTO player (player_id) VALUES (3);
INSERT INTO account_status (account_id, roles) VALUES (3, 'ADMIN');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'blitz', 2664);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'rapid', 2033);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'bullet', 2839);


INSERT INTO users (username, email, password) VALUES ('aouanni', 
'aouanni@gmail.com', '$2a$10$u7DhrJ0vXLg2W.AqE65fX.YG/5OLk13pe3KG9qBP0.E6XrwZSHwCG');
INSERT INTO player (player_id) VALUES (4);
INSERT INTO account_status (account_id, roles) VALUES (4, 'ADMIN');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (4, 'blitz', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (4, 'rapid', 9999);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (4, 'bullet', 9999);


INSERT INTO users (username, email, password) VALUES ('admin', 
'admin@gmail.com', '$2a$10$lwzaQYpjnleYOyRGCohrOe0utts1VySPtdQPyBlPL36h8.rk/zQhK'); --password = {admin123} without {}, for testing to be removed later
INSERT INTO player (player_id) VALUES (5);
INSERT INTO account_status (account_id) VALUES (5);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (5, 'blitz', 1);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (5, 'rapid', 1630);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (5, 'bullet', 1);


INSERT INTO users (username, email, password) VALUES ('client19', 
'client19@gmail.com', '$2a$10$TRCRqJ/oNFLQSuHZuAXKGuqqc1Nyuy/gO2qX11pXn1uxRX.hbpX1.');--password = {client19123} without {}, for testing to be removed later
INSERT INTO player (player_id) VALUES (6);
INSERT INTO account_status (account_id, roles) VALUES (6, 'USER');
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (6, 'blitz', 1500);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (6, 'rapid', 1600);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (6, 'bullet', 100);