package com.ft_chess.ft_trans.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;


@Setter 
@Getter 
@AllArgsConstructor
public class GameSettingDTO {

    private boolean autoQueen;
    private boolean preMove;
    private boolean soundEffect;
    private boolean legalMoves;
    private boolean animation;
    private int     theme;
}
