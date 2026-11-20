package com.ft_chess.ft_trans.records;

import java.util.Date;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PlayerDataRecord(
    @NotBlank String username,
    @NotNull Date joiningDate,
    String bio,
    boolean is_banned,
    Date suspend_time,
    Long rapidElo,
    Long blitzElo,
    Long bulletElo,
    Long win,
    Long lost,
    Long draw,
    Long totalGamesPlayed,
    Long totalFriends
){}
