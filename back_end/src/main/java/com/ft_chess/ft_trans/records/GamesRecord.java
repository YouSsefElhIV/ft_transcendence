package com.ft_chess.ft_trans.records;

import java.util.Date;

public record GamesRecord(
    Long game_id,
    Long white,
    Long black,
    String results,
    String gameType,
    Date timestamp,
    String opponentColor,
    String opponentUsername,
    String opponentImage,
    Long playerElo,
    Long opponentElo
){}
