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
    white_elo BIGINT NOT NULL,
    black_elo BIGINT NOT NULL,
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


-- INSERT INTO games (
--     white_id, black_id, game_type, time_stamp,
--     result, status, reason, message,
--     whiteEx, blackEx, KFact
-- )
-- VALUES
-- -- 1. Admin wins (Blitz, White)
-- (3, 4, 'blitz', NOW() - INTERVAL '1 day',
--  'white win', 'FINISHED', 'checkmate',
--  'Admin won by checkmate', 0.65, 0.35, 20),

-- -- 2. Client wins (Rapid, Black)
-- (3, 4, 'rapid', NOW() - INTERVAL '2 days',
--  'black win', 'FINISHED', 'resign',
--  'Admin resigned', 0.65, 0.35, 20),

-- -- 3. Draw (Bullet)
-- (4, 3, 'bullet', NOW() - INTERVAL '3 days',
--  'draw', 'FINISHED', NULL,
--  'Game ended in a draw', 0.50, 0.50, 20),

-- -- 4. Client wins (Blitz, White)
-- (4, 3, 'blitz', NOW() - INTERVAL '4 days',
--  'white win', 'FINISHED', 'time',
--  'Admin ran out of time', 0.45, 0.55, 20),

-- -- 5. Admin wins (Rapid, Black)
-- (4, 3, 'rapid', NOW() - INTERVAL '5 days',
--  'black win', 'FINISHED', 'checkmate',
--  'Admin won by checkmate', 0.40, 0.60, 20),

-- -- 6. Admin wins (Bullet, White)
-- (3, 4, 'bullet', NOW() - INTERVAL '6 days',
--  'white win', 'FINISHED', 'resign',
--  'Client resigned', 0.55, 0.45, 20),

-- -- 7. Draw (Rapid)
-- (3, 4, 'rapid', NOW() - INTERVAL '8 days',
--  'draw', 'FINISHED', NULL,
--  'Game ended in a draw', 0.50, 0.50, 20),

-- -- 8. Client wins (Blitz, Black)
-- (4, 3, 'blitz', NOW() - INTERVAL '10 days',
--  'black win', 'FINISHED', 'checkmate',
--  'Client won by checkmate', 0.45, 0.55, 20),

-- -- 9. Admin wins (Rapid, White)
-- (3, 4, 'rapid', NOW() - INTERVAL '12 days',
--  'white win', 'FINISHED', 'time',
--  'Client ran out of time', 0.60, 0.40, 20),

-- -- 10. Client wins (Bullet, Black)
-- (3, 4, 'bullet', NOW() - INTERVAL '15 days',
--  'black win', 'FINISHED', 'resign',
--  'Admin resigned', 0.50, 0.50, 20);

--  INSERT INTO games (
--     white_id, black_id, game_type, time_stamp,
--     result, status, reason, message,
--     whiteEx, blackEx, KFact
-- )
-- VALUES
-- -- Game 1: Admin wins as White
-- (3, 5, 'blitz', NOW() - INTERVAL '1 hour',
--  'white win', 'FINISHED', 'checkmate',
--  'Admin won by checkmate', 0.65, 0.35, 20),

-- -- Game 2: Admin loses as Black
-- (6, 3, 'rapid', NOW() - INTERVAL '2 hours',
--  'white win', 'FINISHED', 'resign',
--  'Admin resigned', 0.40, 0.60, 20),

-- -- Game 3: Draw
-- (3, 7, 'bullet', NOW() - INTERVAL '3 hours',
--  'draw', 'FINISHED', NULL,
--  'Game ended in a draw', 0.50, 0.50, 20),

-- -- Game 4: Admin wins as Black
-- (8, 3, 'blitz', NOW() - INTERVAL '4 hours',
--  'black win', 'FINISHED', 'checkmate',
--  'Admin won by checkmate', 0.35, 0.65, 20),

-- -- Game 5: Admin loses as White
-- (3, 9, 'rapid', NOW() - INTERVAL '5 hours',
--  'black win', 'FINISHED', 'time',
--  'Admin ran out of time', 0.55, 0.45, 20),

-- -- Game 6: Admin wins as White
-- (3, 10, 'bullet', NOW() - INTERVAL '6 hours',
--  'white win', 'FINISHED', 'resign',
--  'Opponent resigned', 0.60, 0.40, 20),

-- -- Game 7: Draw
-- (11, 3, 'rapid', NOW() - INTERVAL '7 hours',
--  'draw', 'FINISHED', NULL,
--  'Game ended in a draw', 0.50, 0.50, 20),

-- -- Game 8: Admin wins as Black
-- (12, 3, 'bullet', NOW() - INTERVAL '8 hours',
--  'black win', 'FINISHED', 'time',
--  'Opponent ran out of time', 0.45, 0.55, 20),

-- -- Game 9: Admin loses as Black
-- (13, 3, 'blitz', NOW() - INTERVAL '9 hours',
--  'white win', 'FINISHED', 'checkmate',
--  'Opponent won by checkmate', 0.40, 0.60, 20),

-- -- Game 10: Admin wins as White
-- (3, 14, 'rapid', NOW() - INTERVAL '10 hours',
--  'white win', 'FINISHED', 'checkmate',
--  'Admin won by checkmate', 0.70, 0.30, 20),

-- -- Game 11: Admin loses as White
-- (3, 15, 'bullet', NOW() - INTERVAL '11 hours',
--  'black win', 'FINISHED', 'resign',
--  'Admin resigned', 0.45, 0.55, 20),

-- -- Game 12: Draw
-- (16, 3, 'blitz', NOW() - INTERVAL '12 hours',
--  'draw', 'FINISHED', NULL,
--  'Game ended in a draw', 0.50, 0.50, 20),

-- -- Game 13: Admin wins as Black
-- (17, 3, 'rapid', NOW() - INTERVAL '13 hours',
--  'black win', 'FINISHED', 'checkmate',
--  'Admin won by checkmate', 0.35, 0.65, 20),

-- -- Game 14: Admin wins as White
-- (3, 18, 'blitz', NOW() - INTERVAL '14 hours',
--  'white win', 'FINISHED', 'time',
--  'Opponent ran out of time', 0.60, 0.40, 20),

-- -- Game 15: Admin loses as Black
-- (19, 3, 'bullet', NOW() - INTERVAL '15 hours',
--  'white win', 'FINISHED', 'resign',
--  'Admin resigned', 0.40, 0.60, 20),

-- -- Game 16: Draw
-- (3, 20, 'rapid', NOW() - INTERVAL '16 hours',
--  'draw', 'FINISHED', NULL,
--  'Game ended in a draw', 0.50, 0.50, 20),

-- -- Game 17: Admin wins as White
-- (3, 21, 'bullet', NOW() - INTERVAL '17 hours',
--  'white win', 'FINISHED', 'checkmate',
--  'Admin won by checkmate', 0.65, 0.35, 20),

-- -- Game 18: Admin loses as Black
-- (22, 3, 'blitz', NOW() - INTERVAL '18 hours',
--  'white win', 'FINISHED', 'time',
--  'Admin ran out of time', 0.40, 0.60, 20),

-- -- Game 19: Admin wins as Black
-- (23, 3, 'rapid', NOW() - INTERVAL '19 hours',
--  'black win', 'FINISHED', 'resign',
--  'Opponent resigned', 0.45, 0.55, 20),

-- -- Game 20: Admin loses as White
-- (3, 24, 'bullet', NOW() - INTERVAL '20 hours',
--  'black win', 'FINISHED', 'checkmate',
--  'Opponent won by checkmate', 0.55, 0.45, 20),

-- -- Game 21: Draw
-- (25, 3, 'blitz', NOW() - INTERVAL '21 hours',
--  'draw', 'FINISHED', NULL,
--  'Game ended in a draw', 0.50, 0.50, 20),

-- -- Game 22: Admin wins as White
-- (3, 26, 'rapid', NOW() - INTERVAL '22 hours',
--  'white win', 'FINISHED', 'checkmate',
--  'Admin won by checkmate', 0.70, 0.30, 20),

-- -- Game 23: Admin loses as Black
-- (27, 3, 'bullet', NOW() - INTERVAL '23 hours',
--  'white win', 'FINISHED', 'resign',
--  'Admin resigned', 0.40, 0.60, 20),

-- -- Game 24: Admin wins as Black
-- (28, 3, 'blitz', NOW() - INTERVAL '24 hours',
--  'black win', 'FINISHED', 'time',
--  'Opponent ran out of time', 0.35, 0.65, 20),

-- -- Game 25: Draw
-- (3, 29, 'rapid', NOW() - INTERVAL '25 hours',
--  'draw', 'FINISHED', NULL,
--  'Game ended in a draw', 0.50, 0.50, 20),

-- -- Game 26: Admin wins as White
-- (3, 30, 'bullet', NOW() - INTERVAL '26 hours',
--  'white win', 'FINISHED', 'resign',
--  'Opponent resigned', 0.60, 0.40, 20),

-- -- Game 27: Admin loses as White
-- (3, 31, 'blitz', NOW() - INTERVAL '27 hours',
--  'black win', 'FINISHED', 'checkmate',
--  'Opponent won by checkmate', 0.45, 0.55, 20),

-- -- Game 28: Admin wins as Black
-- (32, 3, 'rapid', NOW() - INTERVAL '28 hours',
--  'black win', 'FINISHED', 'checkmate',
--  'Admin won by checkmate', 0.40, 0.60, 20),

-- -- Game 29: Draw
-- (33, 3, 'bullet', NOW() - INTERVAL '29 hours',
--  'draw', 'FINISHED', NULL,
--  'Game ended in a draw', 0.50, 0.50, 20),

-- -- Game 30: Admin wins as White
-- (3, 34, 'blitz', NOW() - INTERVAL '30 hours',
--  'white win', 'FINISHED', 'time',
--  'Opponent ran out of time', 0.65, 0.35, 20);



-- WITH new_friends(sender_id, reciever_id, status) AS (
--     VALUES
--         (3,  5, 'friends'),
--         (3,  6, 'friends'),
--         (3,  7, 'friends'),
--         (3,  8, 'friends'),
--         (3,  9, 'friends'),
--         (3, 10, 'friends'),
--         (3, 11, 'friends'),
--         (3, 12, 'friends'),
--         (3, 13, 'friends'),
--         (3, 14, 'friends'),
--         (3, 15, 'friends'),
--         (3, 16, 'friends'),
--         (3, 17, 'pending'),
--         (3, 18, 'pending'),
--         (3, 19, 'pending'),
--         (3, 20, 'pending'),
--         (3, 21, 'pending'),
--         (3, 22, 'pending'),
--         (3, 23, 'pending'),
--         (3, 24, 'pending')
-- ),
-- base AS (
--     SELECT COALESCE(MAX(id), 0) AS max_id
--     FROM friends
-- )
-- INSERT INTO friends (id, sender_id, reciever_id, status)
-- SELECT
--     base.max_id + ROW_NUMBER() OVER (ORDER BY nf.reciever_id),
--     nf.sender_id,
--     nf.reciever_id,
--     nf.status
-- FROM new_friends nf
-- CROSS JOIN base
-- WHERE EXISTS (
--     SELECT 1 FROM users u WHERE u.user_id = nf.reciever_id
-- )
-- AND NOT EXISTS (
--     SELECT 1
--     FROM friends f
--     WHERE f.sender_id = nf.sender_id
--       AND f.reciever_id = nf.reciever_id
-- );


-- ==========================================
-- FAKE FRIENDS DATA
-- ==========================================
-- Using IDs starting from 100 to avoid conflicts with any existing data
INSERT INTO friends (id, sender_id, reciever_id, status, update_at, who_block) VALUES
-- Active Friends
(100, 5, 10, 'friends', NOW() - INTERVAL '2 days', NULL),
(101, 6, 11, 'friends', NOW() - INTERVAL '5 days', NULL),
(102, 7, 12, 'friends', NOW() - INTERVAL '1 week', NULL),
(103, 8, 13, 'friends', NOW() - INTERVAL '10 days', NULL),
(104, 9, 14, 'friends', NOW() - INTERVAL '2 weeks', NULL),

-- Pending Requests
(105, 15, 5, 'pending', NOW() - INTERVAL '1 hour', NULL),   -- Player 15 sent request to 5
(106, 16, 6, 'pending', NOW() - INTERVAL '3 hours', NULL),  -- Player 16 sent request to 6
(107, 17, 7, 'pending', NOW() - INTERVAL '1 day', NULL),    -- Player 17 sent request to 7

-- Blocked Users (who_block must be either sender_id or reciever_id)
(108, 18, 8, 'block', NOW() - INTERVAL '3 days', 18),       -- Player 18 blocked Player 8
(109, 19, 9, 'block', NOW() - INTERVAL '4 days', 9);        -- Player 9 blocked Player 19

-- =====================================================================
-- FAKE DATA: Friendships and Chat Messages for Admin (user_id = 3)
-- =====================================================================

-- 1. Insert Friendships: Make all users friends with Admin
-- We use IDs starting from 1000 to avoid conflicts with your existing 
-- explicit inserts (1-20) and the CTE inserts.
INSERT INTO friends (id, sender_id, reciever_id, status, update_at, who_block)
SELECT 
    1000 + ROW_NUMBER() OVER (ORDER BY u.user_id),
    3,                  -- Admin is the sender
    u.user_id,          -- The other user is the receiver
    'friends',          -- Status is friends
    CURRENT_TIMESTAMP,  -- Update time
    NULL                -- No one is blocked
FROM users u
WHERE u.user_id != 3    -- Exclude admin himself
AND NOT EXISTS (
    -- Ensure we don't violate the UNIQUE constraint if a friendship already exists
    SELECT 1 FROM friends f 
    WHERE (f.sender_id = 3 AND f.reciever_id = u.user_id) 
       OR (f.sender_id = u.user_id AND f.reciever_id = 3)
);

-- 2. Insert Chat Messages: Generate fake chat history between Admin and their friends
INSERT INTO chat (type, room_id, sender_id, receiver_id, time, message)
SELECT 
    'friends',
    f.id,               -- The room_id is the friendship ID
    -- Randomly decide who sent the message (Admin or the friend)
    CASE WHEN gs.n % 2 = 0 THEN 3 ELSE u.user_id END,
    CASE WHEN gs.n % 2 = 0 THEN u.user_id ELSE 3 END,
    -- Generate a random timestamp within the last 30 days
    NOW() - (gs.n * INTERVAL '2 hours') - (RANDOM() * INTERVAL '12 hours'),
    -- Pick a random message from the array (PostgreSQL arrays are 1-indexed)
    (ARRAY[
        'Hey, how are you doing?',
        'Good game earlier! That was intense.',
        'Want to play a quick blitz match?',
        'Check out my new profile picture.',
        'Thanks for accepting the friend request!',
        'I just reached a new ELO peak!',
        'See you in the weekend tournament.',
        'GG WP! You almost had me there.',
        'Can you teach me that Sicilian Defense opening?',
        'Let me know when you are online, want to play.',
        'Nice moves today!',
        'I am going to stream some games later.',
        'Do you prefer rapid or bullet?',
        'That checkmate was brilliant.',
        'Rematch?'
    ])[floor(random() * 15 + 1)::int]
FROM friends f
JOIN users u ON (f.sender_id = u.user_id OR f.reciever_id = u.user_id)
-- Generate between 2 and 5 messages per friendship to simulate a real conversation
CROSS JOIN generate_series(1, floor(random() * 4 + 2)::int) AS gs(n)
WHERE (f.sender_id = 3 OR f.reciever_id = 3)
AND u.user_id != 3;



-- =====================================================================
-- FAKE DATA: Game Settings for all existing players
-- =====================================================================
-- This inserts a settings record for every player_id in the player table.
-- We use RANDOM() to create realistic variations in user preferences, 
-- rather than giving every single user the exact same default settings.

INSERT INTO game_setting (
    player_id, 
    auto_queen, 
    pre_move, 
    sound_effect, 
    legal_move, 
    animation
)
SELECT 
    player_id,
    -- 90% of users like auto-queen promotion
    CASE WHEN RANDOM() < 0.90 THEN TRUE ELSE FALSE END,
    
    -- 70% of users enable pre-move
    CASE WHEN RANDOM() < 0.70 THEN TRUE ELSE FALSE END,
    
    -- 85% of users keep sound effects on
    CASE WHEN RANDOM() < 0.85 THEN TRUE ELSE FALSE END,
    
    -- 95% of users keep legal move highlights on
    CASE WHEN RANDOM() < 0.95 THEN TRUE ELSE FALSE END,
    
    -- 30% of users enable piece animations (many competitive players disable this for speed)
    CASE WHEN RANDOM() < 0.30 THEN TRUE ELSE FALSE END
    
FROM player;