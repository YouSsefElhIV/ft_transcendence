package com.ft_chess.ft_trans.records;

import com.ft_chess.ft_trans.annotation.StrongPassword;

import jakarta.validation.constraints.NotBlank;

public record UpdatePasswordRecord(
    @NotBlank String currentPassword,
    @NotBlank @StrongPassword String password,
    @NotBlank @StrongPassword String confirmPassword) {}
