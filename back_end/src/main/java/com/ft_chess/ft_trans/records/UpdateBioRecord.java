package com.ft_chess.ft_trans.records;

import jakarta.validation.constraints.Size;

/**
 * UpdateProfileRecord
 */
public record UpdateBioRecord(
    @Size( max=20 ) String bio
) {}
