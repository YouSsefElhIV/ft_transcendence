package com.ft_chess.ft_trans.records;

import jakarta.validation.constraints.NotBlank;

public record RefreshRecord(
    @NotBlank  String token)
{}