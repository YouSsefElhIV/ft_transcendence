package com.ft_chess.ft_trans.services;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record LoginRecord(
        @NotBlank  String username,
        @NotBlank  String password,
        @NotNull   boolean rememberMe)
{}