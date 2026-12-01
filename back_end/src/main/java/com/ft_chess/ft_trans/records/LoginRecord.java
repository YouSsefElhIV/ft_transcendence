package com.ft_chess.ft_trans.records;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record LoginRecord(
        @NotBlank @Email  String email,
        @NotBlank  String password,
        @NotNull   boolean rememberMe)
{}