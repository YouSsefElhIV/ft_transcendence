package com.ft_chess.ft_trans.records;

import jakarta.validation.constraints.NotBlank;

public record TwoFaRecord(
    Boolean twoFa,
    @NotBlank String password
) {}
