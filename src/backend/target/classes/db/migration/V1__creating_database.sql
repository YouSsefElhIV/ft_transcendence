CREATE SEQUENCE IF NOT EXISTS bookmark_id_seq START WITH 1 INCREMENT BY 50;

CREATE TABLE player
(
    player_id  bigserial   primary key,
    email   varchar(80) NOT NULL UNIQUE,
    password    varchar(100) NOT NULL,
    joining_date    timestamp   NOT NULL
);

CREATE TABLE profile
(
    profile_id  bigserial   primary key,
    username    varchar(20) NOT NULL UNIQUE,
    rapid   int,
    blitz   int,
    bullet  int,   
    role    varchar(10) NOT NULL CHECK (role = 'admin' OR role = 'user'),
    FOREIGN KEY (profile_id) REFERENCES player(player_id)

);

CREATE TABLE games
(
    game_id  bigserial   primary key,
    white_id    bigint NOT NULL,   
    black_id    bigint NOT NULL,   
    game_type   varchar(20) NOT NULL CHECK (game_type = 'rapid' OR game_type = 'blitz' OR game_type = 'bullet'),
    game_date   timestamp   NOT NULL,
    result  varchar(20) NOT NULL CHECK (result = 'white_win' OR result = 'black_win' OR result = 'draw'),
    FOREIGN KEY (white_id) REFERENCES player(player_id),
    FOREIGN KEY (black_id) REFERENCES player(player_id),
    CHECK (white_id <> black_id)
);

CREATE TABLE moves
(
    move_id bigserial   primary key,
    game_id bigint NOT NULL,
    move_number bigint NOT NULL CHECK (move_number > 0),
    move_date   timestamp,
    move    varchar(8) NOT NULL,
    FOREIGN KEY (game_id) REFERENCES games(game_id),
    UNIQUE (game_id, move_number)
);

CREATE TABLE friends
(
    player1_id  bigint NOT NULL CHECK (player1_id > player2_id),
    player2_id  bigint NOT NULL,
    status  varchar(10) NOT NULL CHECK (status = 'accepted' OR status = 'pending' OR status = 'refused'),
    FOREIGN KEY (player1_id) REFERENCES player(player_id),
    FOREIGN KEY (player2_id) REFERENCES player(player_id),
    PRIMARY KEY (player1_id, player2_id)
);

CREATE INDEX white_player_index ON games (white_id);
CREATE INDEX black_player_index ON games (black_id);
CREATE INDEX player1_id_index ON friends (player1_id);
CREATE INDEX game_move_index ON moves (game_id);
