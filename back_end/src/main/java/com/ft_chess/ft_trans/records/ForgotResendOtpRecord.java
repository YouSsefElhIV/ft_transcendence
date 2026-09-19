package com.ft_chess.ft_trans.records;


import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ForgotResendOtpRecord(
    String username,
    @NotBlank @Email String email
) {}
