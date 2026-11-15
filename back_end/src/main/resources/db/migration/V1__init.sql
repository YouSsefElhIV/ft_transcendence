CREATE TABLE users
(
    user_id  bigserial   primary key,
    username    varchar(40) NOT NULL UNIQUE,
    email       varchar(70) NOT NULL UNIQUE,
    password    varchar(120),
    oauth_provider varchar(20) NOT NULL DEFAULT '2CHESS' CHECK ( (oauth_provider = '2CHESS' AND password IS NOT NULL) OR (oauth_provider IN ('2CHESS', 'google', 'intra')) ),
    image       TEXT NOT NULL DEFAULT 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg',
    two_fa      boolean DEFAULT false,
    roles        varchar(10) NOT NULL DEFAULT 'USER' CHECK (roles IN ('USER', 'ADMIN'))
);

CREATE TABLE player
(
    player_id  bigint   primary key REFERENCES "users"(user_id) ON DELETE CASCADE,
    username_last_update timestamp,
    bio varchar(20),
    joining_date timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE friends
(
    id BIGINT PRIMARY KEY,

    sender_id BIGINT NOT NULL REFERENCES "users"(user_id) ON DELETE CASCADE,
    reciever_id BIGINT NOT NULL REFERENCES "users"(user_id) ON DELETE CASCADE,

    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('friends', 'pending', 'block')),

    -- created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    who_block BIGINT REFERENCES "users"(user_id) ON DELETE SET NULL,

    -- CHECKERS
    CONSTRAINT is_self_friends CHECK (sender_id != reciever_id), -- this check every sender is deffernte then reciever
    CONSTRAINT uniq_friends UNIQUE (sender_id, reciever_id), -- this check every column have uniq sender and reciever
    CONSTRAINT uniq_block CHECK (who_block IS NULL OR who_block = sender_id OR who_block = reciever_id) -- this check if the blocker is in freineds
);


-- I need to generate some fake data for testing blocking friends !!!!!!!!!!!!!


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
    is_setup boolean DEFAULT false,
    is_banned       boolean DEFAULT false,
    suspend_time timestamp
);

CREATE TABLE games
(
    game_id bigserial primary key,
    white_id bigint NOT NULL REFERENCES "users"(user_id) ON DELETE CASCADE,
    black_id bigint NOT NULL REFERENCES "users"(user_id) ON DELETE CASCADE,
    white_elo BIGINT NOT NULL,
    black_elo BIGINT NOT NULL,
    game_type varchar(20) NOT NULL check (game_type IN ('blitz', 'rapid', 'bullet')),
    time_stamp TIMESTAMP NOT NULL DEFAULT NOW(),
    result varchar(20) check (result IN ('black win', 'white win', 'draw')),
    status varchar(20) CHECK(status IN ('WAITING','PLAYING','FINISHED')),
    reason varchar(20) CHECK(reason IN ('checkmate', 'time', 'resign', 'stalemate')),
    message varchar(256) NOT NULL,
    whiteEx DOUBLE PRECISION NOT NULL, -- for calculat white elo when win los and draw
    blackEx DOUBLE PRECISION NOT NULL, -- for calculat black elo when win los and draw
    KFact INT NOT NULL DEFAULT 20,
    initial_time BIGINT NOT NULL, -- the initial time for each player
    increment   BIGINT NOT NULL, -- additional time for each move
    white_time  BIGINT, -- remaind time for white player when game is end
    black_time  BIGINT -- remaind time for black player when game is end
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

CREATE TABLE notifications
(
    id          BIGSERIAL PRIMARY KEY,
    player_id     BIGINT REFERENCES "player"(player_id) ON DELETE CASCADE,
    message       TEXT NOT NULL,
    type            VARCHAR(20) CHECK (type IN ('friendRequest', 'challenge', 'message', 'else')),
    time            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_read           BOOLEAN NOT NULL DEFAULT FALSE,
    sender          VARCHAR(40) NOT NULL
);

-- password for admins  = login%Password1234

INSERT INTO users (username, email, password, oauth_provider, image, roles) VALUES ('YouSsefElhIV', 
'YouSsefElhIV@gmail.com', '$2a$12$aSE1K4154NesqURZzPXoFeKHzBVx8pLc4UeXQMSPD5U8hiAYfvdtG',
'2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', 'ADMIN');
INSERT INTO player (player_id) VALUES (1);
INSERT INTO account_status (account_id) VALUES (1);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'blitz', 2500);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'rapid', 2534);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'bullet', 2322);

INSERT INTO users (username, email, password, oauth_provider, image, roles) VALUES ('zaissi', 
'***REMOVED***', '$2a$12$KrddFLK0sBg87AZ1i1Fbne.MMSEu7Wkwuznmv8PLc.DjyxKAMSMRK',
'2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', 'ADMIN');
INSERT INTO player (player_id) VALUES (2);
INSERT INTO account_status (account_id) VALUES (2);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'blitz', 2664);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'rapid', 2022);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'bullet', 2839);


INSERT INTO users (username, email, password, oauth_provider, image, roles) VALUES ('admin', 
'admin@gmail.com', '$2a$12$bNvaQrJuBpQtoDhsPrydZeGj.lUQzMytkRDfwVs/Acb3FH9wrSq.u',
'2CHESS', 'https://cdn.intra.42.fr/users/fa6aedc40c4e722d438d98108b0a69a3/yel-haya.jpg', 'ADMIN'); --password = {admin123} without {}, for testing to be removed later
INSERT INTO player (player_id) VALUES (3);
INSERT INTO account_status (account_id) VALUES (3);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'blitz', 1);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'rapid', 1630);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (3, 'bullet', 1);


INSERT INTO users (username, email, password, oauth_provider, image, two_fa, roles) VALUES ('client19', 
'client19@gmail.com', '$2a$12$CE5G5XoOtHKmLRCrGRWWEusHMYQLQmZ.v0MhCABK2hGOoAllljvr2',
'2CHESS', 'https://images.pexels.com/photos/28118132/pexels-photo-28118132/free-photo-of-sunset-over-the-river-in-the-forest.jpeg?auto=compress&w=1260&h=750&dpr=1', 'true', 'USER');
INSERT INTO player (player_id) VALUES (4);
INSERT INTO account_status (account_id) VALUES (4);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (4, 'blitz', 1500);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (4, 'rapid', 1400);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (4, 'bullet', 100);












INSERT INTO notifications (player_id, message, type, time, is_read, sender) VALUES
-- Recent & Unread (Last 24 Hours)
(3, 'GrandMaster99 sent you a friend request.', 'friendRequest', NOW() - INTERVAL '5 minutes', FALSE, 'admin'),
(3, 'KnightRider challenged you to a game!', 'challenge', NOW() - INTERVAL '15 minutes', FALSE, 'admin'),
(3, 'New message from PawnStar in the lobby.', 'message', NOW() - INTERVAL '1 hour', FALSE, 'admin'),
(3, 'System: Server will restart in 30 minutes.', 'else', NOW() - INTERVAL '2 hours', FALSE, 'admin'),
(3, 'QueenGambit sent you a friend request.', 'friendRequest', NOW() - INTERVAL '3 hours', FALSE, 'admin'),
(3, 'BishopTakesAll challenged you to a game!', 'challenge', NOW() - INTERVAL '4 hours', FALSE, 'admin'),
(3, 'RookieMove sent you a friend request.', 'friendRequest', NOW() - INTERVAL '5 hours', FALSE, 'admin'),
(3, 'System: You reached Top 100 in ELO!', 'else', NOW() - INTERVAL '6 hours', FALSE, 'admin'),
(3, 'New message from CheckmateKing.', 'message', NOW() - INTERVAL '8 hours', FALSE, 'admin'),
(3, 'EnPassantPro challenged you to a game!', 'challenge', NOW() - INTERVAL '10 hours', FALSE, 'admin'),

-- Medium Recent & Mixed (1 to 3 Days Ago)
(3, 'CastleWall sent you a friend request.', 'friendRequest', NOW() - INTERVAL '1 day', TRUE, 'admin'),
(3, 'New message from BlunderBot.', 'message', NOW() - INTERVAL '1 day', FALSE, 'admin'),
(3, 'SacrificeLamb challenged you to a game!', 'challenge', NOW() - INTERVAL '1.5 days', TRUE, 'admin'),
(3, 'System: Weekly tournament starts tomorrow.', 'else', NOW() - INTERVAL '2 days', TRUE, 'client19'),
(3, 'ForkMaster sent you a friend request.', 'friendRequest', NOW() - INTERVAL '2 days', FALSE, 'zaissi'),
(3, 'New message from PinStrategy.', 'message', NOW() - INTERVAL '2.5 days', TRUE, 'admin'),
(3, 'SkewerKing challenged you to a game!', 'challenge', NOW() - INTERVAL '3 days', TRUE, 'admin'),
(3, 'ZugzwangPro sent you a friend request.', 'friendRequest', NOW() - INTERVAL '3 days', TRUE, 'zaissi'),

-- Older & Read (4 to 7 Days Ago)
(3, 'System: Your account was secured with 2FA.', 'else', NOW() - INTERVAL '4 days', TRUE, 'zaissi'),
(3, 'New message from EndgameExpert.', 'message', NOW() - INTERVAL '4 days', TRUE, 'zaissi'),
(3, 'GambitDeclined challenged you to a game!', 'challenge', NOW() - INTERVAL '5 days', TRUE, 'zaissi'),
(3, 'OpeningTheory sent you a friend request.', 'friendRequest', NOW() - INTERVAL '5 days', TRUE, 'zaissi'),
(3, 'System: Maintenance completed successfully.', 'else', NOW() - INTERVAL '6 days', TRUE, 'zaissi'),
(3, 'New message from MiddleGameMaster.', 'message', NOW() - INTERVAL '6 days', TRUE, 'zaissi'),
(3, 'TacticsTrainer challenged you to a game!', 'challenge', NOW() - INTERVAL '7 days', TRUE, 'zaissi'),
(3, 'CheckersHater sent you a friend request.', 'friendRequest', NOW() - INTERVAL '7 days', TRUE, 'zaissi'),

-- Very Old & Read (10 to 30 Days Ago)
(3, 'System: Welcome to the Chess Platform!', 'else', NOW() - INTERVAL '10 days', TRUE, 'system'),
(3, 'New message from GrandmasterFlash.', 'message', NOW() - INTERVAL '12 days', TRUE, 'system'),
(3, 'PawnPromotion challenged you to a game!', 'challenge', NOW() - INTERVAL '14 days', TRUE, 'system'),
(3, 'System: Password changed successfully.', 'else', NOW() - INTERVAL '15 days', TRUE, 'system'),
(3, 'StalemateHero sent you a friend request.', 'friendRequest', NOW() - INTERVAL '20 days', TRUE, 'system'),
(3, 'New message from DrawMaster.', 'message', NOW() - INTERVAL '25 days', TRUE, 'system'),
(3, 'ResignNow challenged you to a game!', 'challenge', NOW() - INTERVAL '30 days', TRUE, 'system');


INSERT INTO notifications (player_id, message, type, time, is_read, sender) VALUES
-- Recent & Unread (Last 24 Hours)
(3, 'GrandMaster99 sent you a friend request.', 'friendRequest', NOW() - INTERVAL '5 minutes', FALSE, 'admin'),
(3, 'KnightRider challenged you to a game!', 'challenge', NOW() - INTERVAL '15 minutes', FALSE, 'admin'),
(3, 'New message from PawnStar in the lobby.', 'message', NOW() - INTERVAL '1 hour', FALSE, 'admin'),
(3, 'System: Server will restart in 30 minutes.', 'else', NOW() - INTERVAL '2 hours', FALSE, 'admin'),
(3, 'QueenGambit sent you a friend request.', 'friendRequest', NOW() - INTERVAL '3 hours', FALSE, 'admin'),
(3, 'BishopTakesAll challenged you to a game!', 'challenge', NOW() - INTERVAL '4 hours', FALSE, 'admin'),
(3, 'RookieMove sent you a friend request.', 'friendRequest', NOW() - INTERVAL '5 hours', FALSE, 'admin'),
(3, 'System: You reached Top 100 in ELO!', 'else', NOW() - INTERVAL '6 hours', FALSE, 'admin'),
(3, 'New message from CheckmateKing.', 'message', NOW() - INTERVAL '8 hours', FALSE, 'admin'),
(3, 'EnPassantPro challenged you to a game!', 'challenge', NOW() - INTERVAL '10 hours', FALSE, 'admin'),

-- Medium Recent & Mixed (1 to 3 Days Ago)
(3, 'CastleWall sent you a friend request.', 'friendRequest', NOW() - INTERVAL '1 day', TRUE, 'admin'),
(3, 'New message from BlunderBot.', 'message', NOW() - INTERVAL '1 day', FALSE, 'admin'),
(3, 'SacrificeLamb challenged you to a game!', 'challenge', NOW() - INTERVAL '1.5 days', TRUE, 'admin'),
(3, 'System: Weekly tournament starts tomorrow.', 'else', NOW() - INTERVAL '2 days', TRUE, 'client19'),
(3, 'ForkMaster sent you a friend request.', 'friendRequest', NOW() - INTERVAL '2 days', FALSE, 'zaissi'),
(3, 'New message from PinStrategy.', 'message', NOW() - INTERVAL '2.5 days', TRUE, 'admin'),
(3, 'SkewerKing challenged you to a game!', 'challenge', NOW() - INTERVAL '3 days', TRUE, 'admin'),
(3, 'ZugzwangPro sent you a friend request.', 'friendRequest', NOW() - INTERVAL '3 days', TRUE, 'zaissi'),

-- Older & Read (4 to 7 Days Ago)
(3, 'System: Your account was secured with 2FA.', 'else', NOW() - INTERVAL '4 days', TRUE, 'zaissi'),
(3, 'New message from EndgameExpert.', 'message', NOW() - INTERVAL '4 days', TRUE, 'zaissi'),
(3, 'GambitDeclined challenged you to a game!', 'challenge', NOW() - INTERVAL '5 days', TRUE, 'zaissi'),
(3, 'OpeningTheory sent you a friend request.', 'friendRequest', NOW() - INTERVAL '5 days', TRUE, 'zaissi'),
(3, 'System: Maintenance completed successfully.', 'else', NOW() - INTERVAL '6 days', TRUE, 'zaissi'),
(3, 'New message from MiddleGameMaster.', 'message', NOW() - INTERVAL '6 days', TRUE, 'zaissi'),
(3, 'TacticsTrainer challenged you to a game!', 'challenge', NOW() - INTERVAL '7 days', TRUE, 'zaissi'),
(3, 'CheckersHater sent you a friend request.', 'friendRequest', NOW() - INTERVAL '7 days', TRUE, 'zaissi'),

-- Very Old & Read (10 to 30 Days Ago)
(3, 'System: Welcome to the Chess Platform!', 'else', NOW() - INTERVAL '10 days', TRUE, 'system'),
(3, 'New message from GrandmasterFlash.', 'message', NOW() - INTERVAL '12 days', TRUE, 'system'),
(3, 'PawnPromotion challenged you to a game!', 'challenge', NOW() - INTERVAL '14 days', TRUE, 'system'),
(3, 'System: Password changed successfully.', 'else', NOW() - INTERVAL '15 days', TRUE, 'system'),
(3, 'StalemateHero sent you a friend request.', 'friendRequest', NOW() - INTERVAL '20 days', TRUE, 'system'),
(3, 'New message from DrawMaster.', 'message', NOW() - INTERVAL '25 days', TRUE, 'system'),
(3, 'ResignNow challenged you to a game!', 'challenge', NOW() - INTERVAL '30 days', TRUE, 'system');


INSERT INTO users (username, email, password, oauth_provider, image, two_fa, roles) VALUES
('xxplayerxx', 'xxplayerxx@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('noClient', 'noClient@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('Test', 'Test@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client23', 'client23@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'ADMIN'),
('client24', 'client24@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client25', 'client25@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client26', 'client26@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client27', 'client27@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('bss', 'bss@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client29', 'client29@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client30', 'client30@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client31', 'client31@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client32', 'client32@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client33', 'client33@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client34', 'client34@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'ADMIN'),
('client35', 'client35@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client36', 'client36@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client37', 'client37@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('user102', 'user102@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client39', 'client39@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client40', 'client40@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client41', 'client41@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client42', 'client42@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client43', 'client43@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'ADMIN'),
('client44', 'client44@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('Guest10025', 'Guest10025@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client46', 'client46@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client47', 'client47@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client48', 'client48@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client49', 'client49@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('ggfkd102', 'ggfkd102@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client51', 'client51@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client52', 'client52@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client53', 'client53@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client54', 'client54@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client55', 'client55@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'ADMIN'),
('client56', 'client56@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client57', 'client57@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client58', 'client58@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client59', 'client59@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client60', 'client60@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client61', 'client61@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client62', 'client62@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client63', 'client63@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'ADMIN'),
('client64', 'client64@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client65', 'client65@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client66', 'client66@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client67', 'client67@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER'),
('client68', 'client68@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', true, 'USER'),
('client69', 'client69@gmail.com', '$2a$12$1th42KoFZBXrIo7Raa1aX.UGK9RdCL3qTBuiDE1WfV9mFXdSmFf7i', '2CHESS', 'https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg', false, 'USER');


INSERT INTO player (player_id, joining_date) VALUES
(5, '2026-01-05'),
(6, '2026-01-12'),
(7, '2026-01-24'),
(8, '2026-02-02'),
(9, '2026-02-14'),
(10, '2026-02-21'),
(11, '2026-03-03'),
(12, '2026-03-15'),
(13, '2026-03-22'),
(14, '2026-04-01'),
(15, '2026-04-11'),
(16, '2026-04-19'),
(17, '2026-04-27'),
(18, '2026-05-03'),
(19, '2026-05-14'),
(20, '2026-05-21'),
(21, '2026-06-01'),
(22, '2026-06-08'),
(23, '2026-06-16'),
(24, '2026-06-24'),
(25, '2026-07-02'),
(26, '2026-07-09'),
(27, '2026-07-17'),
(28, '2026-07-25'),
(29, '2026-08-01'),
(30, '2026-08-08'),
(31, '2026-08-15'),
(32, '2026-08-22'),
(33, '2026-08-29'),
(34, '2026-09-01'),
(35, '2026-09-05'),
(36, '2026-09-08'),
(37, '2026-09-11'),
(38, '2026-09-14'),
(39, '2026-09-17'),
(40, '2026-09-20'),
(41, '2026-09-23'),
(42, '2026-09-26'),
(43, '2026-09-28'),
(44, '2026-09-30'),
(45, '2026-10-01'),
(46, '2026-10-01'),
(47, '2026-10-02'),
(48, '2026-10-02'),
(49, '2026-10-03'),
(50, '2026-10-03'),
(51, '2026-10-04'),
(52, '2026-10-04'),
(53, '2026-10-05'),
(54, '2026-10-06');


INSERT INTO account_status (account_id) VALUES
(5),(6),(7),(8),(9),(10),(11),(12),(13),(14),
(15),(16),(17),(18),(19),(20),(21),(22),(23),(24),
(25),(26),(27),(28),(29),(30),(31),(32),(33),(34),
(35),(36),(37),(38),(39),(40),(41),(42),(43),(44),
(45),(46),(47),(48),(49),(50),(51),(52),(53),(54);


INSERT INTO elo (player_id, rating_type, rating_value) VALUES
(5, 'blitz', 1120),
(5, 'rapid', 1250),
(5, 'bullet', 980),

(6, 'blitz', 1380),
(6, 'rapid', 1420),
(6, 'bullet', 1210),

(7, 'blitz', 1560),
(7, 'rapid', 1490),
(7, 'bullet', 1320),

(8, 'blitz', 980),
(8, 'rapid', 1100),
(8, 'bullet', 850),

(9, 'blitz', 1740),
(9, 'rapid', 1680),
(9, 'bullet', 1590),

(10, 'blitz', 1210),
(10, 'rapid', 1300),
(10, 'bullet', 1050),

(11, 'blitz', 1460),
(11, 'rapid', 1520),
(11, 'bullet', 1380),

(12, 'blitz', 1890),
(12, 'rapid', 1810),
(12, 'bullet', 1760),

(13, 'blitz', 1340),
(13, 'rapid', 1280),
(13, 'bullet', 1190),

(14, 'blitz', 1030),
(14, 'rapid', 1170),
(14, 'bullet', 920),

(15, 'blitz', 1610),
(15, 'rapid', 1580),
(15, 'bullet', 1450),

(16, 'blitz', 1420),
(16, 'rapid', 1390),
(16, 'bullet', 1260),

(17, 'blitz', 2010),
(17, 'rapid', 1940),
(17, 'bullet', 1870),

(18, 'blitz', 1180),
(18, 'rapid', 1230),
(18, 'bullet', 1010),

(19, 'blitz', 1510),
(19, 'rapid', 1470),
(19, 'bullet', 1360),

(20, 'blitz', 1290),
(20, 'rapid', 1350),
(20, 'bullet', 1150),

(21, 'blitz', 1670),
(21, 'rapid', 1720),
(21, 'bullet', 1540),

(22, 'blitz', 940),
(22, 'rapid', 1050),
(22, 'bullet', 800),

(23, 'blitz', 1820),
(23, 'rapid', 1760),
(23, 'bullet', 1690),

(24, 'blitz', 1350),
(24, 'rapid', 1410),
(24, 'bullet', 1200),

(25, 'blitz', 1490),
(25, 'rapid', 1550),
(25, 'bullet', 1370),

(26, 'blitz', 1080),
(26, 'rapid', 1140),
(26, 'bullet', 900),

(27, 'blitz', 1930),
(27, 'rapid', 1880),
(27, 'bullet', 1790),

(28, 'blitz', 1270),
(28, 'rapid', 1320),
(28, 'bullet', 1100),

(29, 'blitz', 1580),
(29, 'rapid', 1620),
(29, 'bullet', 1480),

(30, 'blitz', 1160),
(30, 'rapid', 1200),
(30, 'bullet', 990),

(31, 'blitz', 1710),
(31, 'rapid', 1650),
(31, 'bullet', 1520),

(32, 'blitz', 1440),
(32, 'rapid', 1500),
(32, 'bullet', 1310),

(33, 'blitz', 980),
(33, 'rapid', 1020),
(33, 'bullet', 870),

(34, 'blitz', 1860),
(34, 'rapid', 1790),
(34, 'bullet', 1700),

(35, 'blitz', 1320),
(35, 'rapid', 1370),
(35, 'bullet', 1160),

(36, 'blitz', 1540),
(36, 'rapid', 1480),
(36, 'bullet', 1410),

(37, 'blitz', 1190),
(37, 'rapid', 1260),
(37, 'bullet', 1030),

(38, 'blitz', 1780),
(38, 'rapid', 1840),
(38, 'bullet', 1650),

(39, 'blitz', 1410),
(39, 'rapid', 1460),
(39, 'bullet', 1290),

(40, 'blitz', 1990),
(40, 'rapid', 1910),
(40, 'bullet', 1830),

(41, 'blitz', 1250),
(41, 'rapid', 1310),
(41, 'bullet', 1090),

(42, 'blitz', 1630),
(42, 'rapid', 1590),
(42, 'bullet', 1500),

(43, 'blitz', 1070),
(43, 'rapid', 1120),
(43, 'bullet', 890),

(44, 'blitz', 1480),
(44, 'rapid', 1530),
(44, 'bullet', 1340),

(45, 'blitz', 1720),
(45, 'rapid', 1690),
(45, 'bullet', 1570),

(46, 'blitz', 1370),
(46, 'rapid', 1430),
(46, 'bullet', 1220),

(47, 'blitz', 1880),
(47, 'rapid', 1830),
(47, 'bullet', 1740),

(48, 'blitz', 1150),
(48, 'rapid', 1210),
(48, 'bullet', 950),

(49, 'blitz', 1590),
(49, 'rapid', 1540),
(49, 'bullet', 1460),

(50, 'blitz', 1300),
(50, 'rapid', 1360),
(50, 'bullet', 1120),

(51, 'blitz', 1760),
(51, 'rapid', 1710),
(51, 'bullet', 1600),

(52, 'blitz', 1230),
(52, 'rapid', 1290),
(52, 'bullet', 1060),

(53, 'blitz', 1950),
(53, 'rapid', 1870),
(53, 'bullet', 1810),

(54, 'blitz', 1470),
(54, 'rapid', 1510),
(54, 'bullet', 1390);

INSERT INTO friends (id, sender_id, reciever_id, status) VALUES
-- ── admin (3) — many friends so /messages is rich ──
(1,  3,  2,  'friends'),   -- admin ↔ zaissi
(2,  1,  3,  'friends'),   -- YouSsefElhIV ↔ admin
(3,  3,  4,  'friends'),   -- admin ↔ client19
(4,  5,  3,  'friends'),   -- xxplayerxx ↔ admin
(5,  6,  3,  'pending'),   -- noClient → admin  (incoming)
(6,  3,  7,  'pending'),   -- admin → Test      (outgoing)
(7,  3,  8,  'friends'),   -- admin ↔ client23
(8,  3,  9,  'friends'),   -- admin ↔ client24

-- ── client19 (4) ──
(9,  4, 10,  'friends'),   -- client19 ↔ client25
(10, 4, 11,  'friends'),   -- client19 ↔ client26
(11, 12, 4,  'pending'),   -- client27 → client19  (incoming)

-- ── others (spread across the roster) ──
(12, 5, 10,  'friends'),   -- xxplayerxx ↔ client25
(13, 6,  7,  'friends'),   -- noClient  ↔ Test
(14, 13, 14, 'friends'),   -- bss       ↔ client29
(15, 15, 16, 'friends'),   -- client30  ↔ client31
(16, 17, 18, 'friends'),   -- client32  ↔ client33
(17, 19, 20, 'friends'),   -- client34  ↔ client35
(18, 21, 22, 'pending'),   -- client36  → client37
(19, 23, 24, 'friends'),   -- user102   ↔ client39
(20, 25, 26, 'friends');   -- client40  ↔ client41


    -- initial_time BIGINT NOT NULL, -- the initial time for each player
    -- increment   BIGINT NOT NULL, -- additional time for each move
    -- white_time  BIGINT, -- remaind time for white player when game is end
    -- black_time  BIGINT -- remaind time for black player when game is end

-- WITH game_data(opponent_id, game_type, days_ago, admin_white, result, reason, message) AS (
--     VALUES
--     -- BLITZ (15)
--     (1,'blitz',39,true,'white win','checkmate','White wins by checkmate'),
--     (2,'blitz',36,false,'black win','time','Black wins on time'),
--     (4,'blitz',33,true,'draw',NULL,'Game drawn by agreement'),
--     (1,'blitz',30,false,'white win','resign','Black resigns'),
--     (2,'blitz',27,true,'black win','checkmate','Black wins by checkmate'),
--     (4,'blitz',24,false,'draw',NULL,'Game drawn by agreement'),
--     (1,'blitz',21,true,'white win','time','Black runs out of time'),
--     (2,'blitz',18,false,'black win','checkmate','Black wins by checkmate'),
--     (4,'blitz',15,true,'draw',NULL,'Game ends in stalemate'),
--     (1,'blitz',12,false,'white win','checkmate','White wins by checkmate'),
--     (2,'blitz',9,true,'black win','resign','White resigns'),
--     (4,'blitz',7,false,'draw',NULL,'Game drawn by agreement'),
--     (1,'blitz',5,true,'white win','checkmate','White wins by checkmate'),
--     (2,'blitz',3,false,'black win','time','White runs out of time'),
--     (4,'blitz',2,true,'draw',NULL,'Game drawn by agreement'),

--     -- RAPID (13)
--     (1,'rapid',38,false,'black win','checkmate','Black wins by checkmate'),
--     (2,'rapid',35,true,'white win','resign','Black resigns'),
--     (4,'rapid',32,false,'draw',NULL,'Game drawn by agreement'),
--     (1,'rapid',29,true,'black win','time','White runs out of time'),
--     (2,'rapid',26,false,'white win','checkmate','White wins by checkmate'),
--     (4,'rapid',23,true,'draw',NULL,'Game ends in stalemate'),
--     (1,'rapid',20,false,'black win','resign','White resigns'),
--     (2,'rapid',17,true,'white win','checkmate','White wins by checkmate'),
--     (4,'rapid',14,false,'draw',NULL,'Game drawn by agreement'),
--     (1,'rapid',11,true,'black win','checkmate','Black wins by checkmate'),
--     (2,'rapid',8,false,'white win','time','Black runs out of time'),
--     (4,'rapid',6,true,'white win','resign','Black resigns'),
--     (1,'rapid',4,false,'draw',NULL,'Game drawn by agreement'),

--     -- BULLET (12)
--     (2,'bullet',34,true,'white win','time','Black runs out of time'),
--     (4,'bullet',31,false,'black win','checkmate','Black wins by checkmate'),
--     (1,'bullet',28,true,'draw',NULL,'Game drawn by agreement'),
--     (2,'bullet',25,false,'white win','resign','Black resigns'),
--     (4,'bullet',22,true,'black win','checkmate','Black wins by checkmate'),
--     (1,'bullet',19,false,'draw',NULL,'Game ends in stalemate'),
--     (2,'bullet',16,true,'white win','checkmate','White wins by checkmate'),
--     (4,'bullet',13,false,'black win','time','White runs out of time'),
--     (1,'bullet',10,true,'draw',NULL,'Game drawn by agreement'),
--     (2,'bullet',6,false,'white win','checkmate','White wins by checkmate'),
--     (4,'bullet',3,true,'black win','resign','White resigns'),
--     (1,'bullet',1,false,'black win','checkmate','Black wins by checkmate')
-- ),
-- ordered_games AS (
--     SELECT *,
--         ROW_NUMBER() OVER (ORDER BY days_ago DESC, game_type, opponent_id) AS game_order
--     FROM game_data
-- ),
-- ratings AS (
--     SELECT
--         g.*,
--         CASE g.game_type
--             WHEN 'blitz' THEN 1800
--             WHEN 'rapid' THEN 1800
--             WHEN 'bullet' THEN 1800
--         END AS initial_rating,
--         e.rating_value AS opponent_rating
--     FROM ordered_games g
--     JOIN elo e
--       ON e.player_id = g.opponent_id
--      AND e.rating_type = g.game_type
-- ),
-- progression AS (
--     SELECT *,
--         CASE WHEN admin_white THEN initial_rating ELSE opponent_rating END AS white_elo,
--         CASE WHEN admin_white THEN opponent_rating ELSE initial_rating END AS black_elo,
--         CASE
--             WHEN admin_white THEN
--                 1.0 / (1.0 + POWER(10.0, (opponent_rating - initial_rating)::double precision / 400.0))
--             ELSE
--                 1.0 / (1.0 + POWER(10.0, (initial_rating - opponent_rating)::double precision / 400.0))
--         END AS admin_expected
--     FROM ratings
-- )
-- INSERT INTO games (
--     white_id, black_id, white_elo, black_elo, game_type,
--     time_stamp, result, status, reason, message,
--     whiteEx, blackEx, KFact
-- )
-- SELECT
--     CASE WHEN admin_white THEN 3 ELSE opponent_id END,
--     CASE WHEN admin_white THEN opponent_id ELSE 3 END,
--     white_elo,
--     black_elo,
--     game_type,
--     NOW() - (days_ago || ' days')::interval,
--     result,
--     'FINISHED',
--     reason,
--     message,
--     1.0 / (1.0 + POWER(10.0, (black_elo - white_elo)::double precision / 400.0)),
--     1.0 / (1.0 + POWER(10.0, (white_elo - black_elo)::double precision / 400.0)),
--     20
-- FROM progression;


WITH game_data(
    opponent_id,
    game_type,
    days_ago,
    admin_white,
    result,
    reason,
    message
) AS (
    VALUES
    -- BLITZ (15)
    (1, 'blitz', 39, true,  'white win', 'checkmate', 'White wins by checkmate'),
    (2, 'blitz', 36, false, 'black win', 'time',      'Black wins on time'),
    (4, 'blitz', 33, true,  'draw',      NULL,        'Game drawn by agreement'),
    (1, 'blitz', 30, false, 'white win', 'resign',    'Black resigns'),
    (2, 'blitz', 27, true,  'black win', 'checkmate', 'Black wins by checkmate'),
    (4, 'blitz', 24, false, 'draw',      NULL,        'Game drawn by agreement'),
    (1, 'blitz', 21, true,  'white win', 'time',      'Black runs out of time'),
    (2, 'blitz', 18, false, 'black win', 'checkmate', 'Black wins by checkmate'),
    (4, 'blitz', 15, true,  'draw',      NULL,        'Game ends in stalemate'),
    (1, 'blitz', 12, false, 'white win', 'checkmate', 'White wins by checkmate'),
    (2, 'blitz',  9, true,  'black win', 'resign',    'White resigns'),
    (4, 'blitz',  7, false, 'draw',      NULL,        'Game drawn by agreement'),
    (1, 'blitz',  5, true,  'white win', 'checkmate', 'White wins by checkmate'),
    (2, 'blitz',  3, false, 'black win', 'time',      'White runs out of time'),
    (4, 'blitz',  2, true,  'draw',      NULL,        'Game drawn by agreement'),

    -- RAPID (13)
    (1, 'rapid', 38, false, 'black win', 'checkmate', 'Black wins by checkmate'),
    (2, 'rapid', 35, true,  'white win', 'resign',    'Black resigns'),
    (4, 'rapid', 32, false, 'draw',      NULL,        'Game drawn by agreement'),
    (1, 'rapid', 29, true,  'black win', 'time',      'White runs out of time'),
    (2, 'rapid', 26, false, 'white win', 'checkmate', 'White wins by checkmate'),
    (4, 'rapid', 23, true,  'draw',      NULL,        'Game ends in stalemate'),
    (1, 'rapid', 20, false, 'black win', 'resign',    'White resigns'),
    (2, 'rapid', 17, true,  'white win', 'checkmate', 'White wins by checkmate'),
    (4, 'rapid', 14, false, 'draw',      NULL,        'Game drawn by agreement'),
    (1, 'rapid', 11, true,  'black win', 'checkmate', 'Black wins by checkmate'),
    (2, 'rapid',  8, false, 'white win', 'time',      'Black runs out of time'),
    (4, 'rapid',  6, true,  'white win', 'resign',    'Black resigns'),
    (1, 'rapid',  4, false, 'draw',      NULL,        'Game drawn by agreement'),

    -- BULLET (12)
    (2, 'bullet', 34, true,  'white win', 'time',      'Black runs out of time'),
    (4, 'bullet', 31, false, 'black win', 'checkmate', 'Black wins by checkmate'),
    (1, 'bullet', 28, true,  'draw',      NULL,        'Game drawn by agreement'),
    (2, 'bullet', 25, false, 'white win', 'resign',    'Black resigns'),
    (4, 'bullet', 22, true,  'black win', 'checkmate', 'Black wins by checkmate'),
    (1, 'bullet', 19, false, 'draw',      NULL,        'Game ends in stalemate'),
    (2, 'bullet', 16, true,  'white win', 'checkmate', 'White wins by checkmate'),
    (4, 'bullet', 13, false, 'black win', 'time',      'White runs out of time'),
    (1, 'bullet', 10, true,  'draw',      NULL,        'Game drawn by agreement'),
    (2, 'bullet',  6, false, 'white win', 'checkmate', 'White wins by checkmate'),
    (4, 'bullet',  3, true,  'black win', 'resign',    'White resigns'),
    (1, 'bullet',  1, false, 'black win', 'checkmate', 'Black wins by checkmate')
),

ordered_games AS (
    SELECT *,
           ROW_NUMBER() OVER (
               ORDER BY days_ago DESC, game_type, opponent_id
           ) AS game_order
    FROM game_data
),

ratings AS (
    SELECT
        g.*,
        1800 AS initial_rating,
        e.rating_value AS opponent_rating
    FROM ordered_games g
    JOIN elo e
      ON e.player_id = g.opponent_id
     AND e.rating_type = g.game_type
),

progression AS (
    SELECT *,
        CASE
            WHEN admin_white THEN initial_rating
            ELSE opponent_rating
        END AS white_elo,

        CASE
            WHEN admin_white THEN opponent_rating
            ELSE initial_rating
        END AS black_elo
    FROM ratings
)

INSERT INTO games (
    white_id,
    black_id,
    white_elo,
    black_elo,
    game_type,
    time_stamp,
    result,
    status,
    reason,
    message,
    whiteEx,
    blackEx,
    KFact,
    initial_time,
    increment
)
SELECT
    CASE WHEN admin_white THEN 3 ELSE opponent_id END,
    CASE WHEN admin_white THEN opponent_id ELSE 3 END,

    white_elo,
    black_elo,
    game_type,

    NOW() - (days_ago || ' days')::interval,

    result,
    'FINISHED',
    reason,
    message,

    1.0 / (
        1.0 + POWER(
            10.0,
            (black_elo - white_elo)::double precision / 400.0
        )
    ),

    1.0 / (
        1.0 + POWER(
            10.0,
            (white_elo - black_elo)::double precision / 400.0
        )
    ),

    20,

    CASE game_type
        WHEN 'blitz'  THEN 180000
        WHEN 'rapid'  THEN 600000
        WHEN 'bullet' THEN 60000
    END,

    0

FROM progression;


-- Note: use the chronological Elo progression block below
-- if you need each game's stored Elo to reflect the previous game's result.
