package com.ft_chess.ft_trans.records;
import com.ft_chess.ft_trans.annotation.ValidUsername;
import jakarta.validation.constraints.NotBlank;


public record TwoFaOtpRecord (
    @NotBlank @ValidUsername  String username,
    int code
    ){}
