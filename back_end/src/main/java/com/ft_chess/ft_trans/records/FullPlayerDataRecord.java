package com.ft_chess.ft_trans.records;

import java.util.Date;
import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record FullPlayerDataRecord(
    @NotBlank String username,
    @NotNull Date joiningDate,
    String bio,
    boolean is_banned,
    boolean is_suspended,
    Long rapidElo,
    Long blitzElo,
    Long bulletElo,
    Long win,
    Long lost,
    Long draw,
    Long totalGamesPlayed,
    Long totalFriends,
    List<GamesRecord> games,
    List<GamesRecord> rapidGames,
    List<GamesRecord> blitzGames,
    List<GamesRecord> bulletGames,
    List<FriendsRecord> friends,
    boolean self
)
{
    public FullPlayerDataRecord(
        PlayerDataRecord player, List<GamesRecord> games, List<GamesRecord> rapidGames, List<GamesRecord> blitzGames, List<GamesRecord> bulletGames, List<FriendsRecord> friends, boolean self, boolean is_suspended
    ){
        this(player.username(), player.joiningDate(), player.bio(), player.is_banned(), is_suspended,
        player.rapidElo(), player.blitzElo(), player.bulletElo(), player.win(), player.lost(), player.draw(),
        player.totalGamesPlayed(), player.totalFriends(), games, rapidGames, blitzGames, bulletGames, friends, self);
    }
}
