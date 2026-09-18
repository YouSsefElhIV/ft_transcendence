package com.ft_chess.ft_trans.exceptions;


import lombok.AllArgsConstructor;

@AllArgsConstructor
public class RefusingTermsException extends RuntimeException{
    public RefusingTermsException (String msg){
        super(msg);
    }

}
