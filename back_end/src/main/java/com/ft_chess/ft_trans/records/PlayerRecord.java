package com.ft_chess.ft_trans.records;

import jakarta.validation.constraints.NotBlank;

public record PlayerRecord(
    @NotBlank String username,
    @NotBlank String image,
    Long elo,
    Long rank
) {}
