CREATE TABLE users
(
    user_id  bigserial   primary key,
    username    varchar(40) NOT NULL UNIQUE,
    email       varchar(70) NOT NULL UNIQUE,
    password    varchar(120),
    oauth_provider varchar(20) NOT NULL DEFAULT '2CHESS' CHECK ( (oauth_provider = '2CHESS' AND password IS NOT NULL) OR (oauth_provider IN ('2CHESS', 'google', 'intra')) ),
    image       TEXT NOT NULL DEFAULT 'defaultImage.png',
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
    id BIGSERIAL PRIMARY KEY ,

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
    animation   BOOLEAN DEFAULT FALSE NOT NULL,
    theme       BIGINT  DEFAULT 1 CHECK (theme IN (1, 2, 3, 4, 5))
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



INSERT INTO users (username, email, password, oauth_provider, image, roles) VALUES ('Youssef', 
'YouSsefElhIV@gmail.com', '$2a$12$93WhW2lrxGDswAWhuw3ZMe8qZkhD2nc781KY7OJ789OsUWOCOSfei',
'2CHESS', 'defaultImage.png', 'ADMIN');
INSERT INTO player (player_id) VALUES (1);
INSERT INTO account_status (account_id) VALUES (1);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'blitz', 2500);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'rapid', 2534);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (1, 'bullet', 2322);

INSERT INTO users (username, email, password, oauth_provider, image, roles) VALUES ('zaissi', 
'***REMOVED***', '$2a$12$tiNnIJ7c8T.c7PAm7qPJh.7aHSLC6XGkzY0.MOIAsvwi8.re6hjzG',
'2CHESS', 'defaultImage.png', 'ADMIN');
INSERT INTO player (player_id) VALUES (2);
INSERT INTO account_status (account_id) VALUES (2);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'blitz', 2664);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'rapid', 2022);
INSERT INTO elo (player_id, rating_type, rating_value) VALUES (2, 'bullet', 2839);