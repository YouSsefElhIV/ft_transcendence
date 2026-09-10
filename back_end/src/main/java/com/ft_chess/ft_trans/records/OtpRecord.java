package com.ft_chess.ft_trans.records;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;


public record OtpRecord (
    @NotBlank @Email String email,
    int code
    ){}
