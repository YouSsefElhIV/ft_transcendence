package com.ft_chess.ft_trans.records;

import com.ft_chess.ft_trans.annotation.ValidUsername;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * ResendOtpRecord
 */
public record RegisterResendOtpRecord(
    @NotBlank @ValidUsername String username,
    @NotBlank @Email String email
) {}
