package com.ft_chess.ft_trans.services;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import com.ft_chess.ft_trans.entities.Elo;
import com.ft_chess.ft_trans.repositories.EloRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RatingService {

    private final EloRepo eloRepo;
    private final StringRedisTemplate redis;

    @Transactional
    public Map<String, Double> WinnerRating(Long winnerId, Long loserId, Long gameId, String Wincolore, String GameType, Map<Object, Object> gameRedis) {
        Map<String, Double> res = new HashMap<>();

        // Object userRawId = redis.opsForHash().get(GameKey, "white");
        // ------------[ add new rating to winner ]-------------------

        // Object newWinerValueRaw = gameRedis.get(Wincolore.equals("white") ? "WReating" : "BReating");
        Object newWinerValueRaw = gameRedis.get(Wincolore.equals("white") ? "Wwin" : "Bwin");
        if (newWinerValueRaw == null)
            throw new IllegalStateException("Winner Rating doesn't found in Redis!!!!!");
        double newWinerValue = Double.parseDouble(newWinerValueRaw.toString()); // get winner value
                                                                                              // ["win:draw:los"]
        Elo WinnerElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(winnerId, GameType)
                .orElseThrow(() -> new IllegalStateException("Winner Reting doesn't found in DB!!!!"));

        double newRating = Math.round(WinnerElo.getRatingValue() + newWinerValue);
        res.put("white".equals(Wincolore) ? "white" : "black", newRating);
        WinnerElo.setRatingValue(newRating);
        eloRepo.save(WinnerElo);

        // ------------[ add new rating to winner ]-------------------

        // ------------[ remove rating from loser ]-------------------

        // Object removeLoserValueRaw = gameRedis.get(Wincolore.equals("white") ? "BReating" : "WReating");
        Object removeLoserValueRaw = gameRedis.get(Wincolore.equals("white") ? "Blos" : "Wlos");
        if (removeLoserValueRaw == null)
            throw new IllegalStateException("Loser Rating doesn't found in Redis!!!!");
        double newLoserValue = Double.parseDouble(removeLoserValueRaw.toString()); // get winner
                                                                                                 // value
                                                                                                 // ["win:draw:los"]
        Elo loserElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(loserId, GameType)
                .orElseThrow(() -> new IllegalStateException("Loser Reting doesn't found in DB!!!!"));
        double loserRating = Math.round(loserElo.getRatingValue() + newLoserValue);
        loserElo.setRatingValue(loserRating);
        res.put("white".equals(Wincolore) ? "black" : "white", loserRating);
        eloRepo.save(loserElo);

        // ------------[ remove rating from loser ]-------------------

        return res;
    }

    @Transactional
    public void DrawRating(Long playerOneId, Long playerTwoId, Long gameId, String gameType, Map<Object, Object> gameRedis) {

        Object PlayerOneValueRaw = gameRedis.get("Wdraw");
        if (PlayerOneValueRaw == null)
            throw new IllegalStateException("White Rating doesn't found in Redis!!!!");
        double newPlayerOneValue = Double.parseDouble(PlayerOneValueRaw.toString().split(":")[1]);
        Elo PlayerOneElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(playerOneId, gameType)
                .orElseThrow(() -> new IllegalStateException("White Rating doesn't found in DB!!!"));
        double newRating = Math.round(PlayerOneElo.getRatingValue() + newPlayerOneValue);
        PlayerOneElo.setRatingValue(newRating);
        eloRepo.save(PlayerOneElo);

        Object playerTwoValueRaw = gameRedis.get("Bdraw");
        if (playerTwoValueRaw == null)
            throw new IllegalStateException("Black Rating doesn't found in Redis!!!!");
        double playerTwoValue = Double.parseDouble(playerTwoValueRaw.toString().split(":")[1]);
        Elo playerTwoElo = eloRepo.findByKeyPlayerIdAndKeyRatingType(playerTwoId, gameType)
                .orElseThrow(() -> new IllegalStateException("Black Rating doesn't found in DB!!!!"));

        double newBlackRating = Math.round(playerTwoElo.getRatingValue() + playerTwoValue);
        playerTwoElo.setRatingValue(newBlackRating);
        eloRepo.save(playerTwoElo);
    }
}
