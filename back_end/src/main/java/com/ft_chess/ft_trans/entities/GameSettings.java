package com.ft_chess.ft_trans.entities;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name="game_setting")
public class GameSettings {
    @Id
    @Column(name="player_id")
    private Long playerId;

    @Column(name="auto_queen")
    private boolean autoQueen;

    @Column(name="pre_move")
    private boolean preMove;

    @Column(name="sound_effect")
    private boolean soundEffect;

    @Column(name="legal_move")
    private boolean legalMoves;

    @Column(name = "animation")
    private boolean animation;

    @Column(name = "theme")
    private int theme;
}
