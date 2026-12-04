package com.ft_chess.ft_trans.records;

import com.esotericsoftware.kryo.serializers.FieldSerializer.NotNull;

import jakarta.validation.constraints.NotBlank;

public record TwoFaRecord(
    @NotNull  Boolean twoFa,
    @NotBlank String password
) {}
