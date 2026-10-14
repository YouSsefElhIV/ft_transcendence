package com.ft_chess.ft_trans.DTO;

import java.sql.Timestamp;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@AllArgsConstructor
@NoArgsConstructor 
public class ChatDto {

    private String username;

    private Long   id;

    private String message;

    private Timestamp time;

    private boolean isLast;

}
