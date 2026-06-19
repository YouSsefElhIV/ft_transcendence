package com.ft_chess.ft_trans.services;

import jakarta.validation.constraints.NotBlank;

public record RefreshRecord(
    @NotBlank  String token)
{}