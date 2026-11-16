package com.ft_chess.ft_trans.records;

import jakarta.validation.constraints.NotBlank;

public record PlayerRecord(
    @NotBlank String username,
    Long elo,
    Long rank
) {}
