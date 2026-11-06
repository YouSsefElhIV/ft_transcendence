package com.ft_chess.ft_trans.records;


import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record UpdateRatingRecord (
    @NotBlank String username,
    @Min(1) @Max(9999) int rapid,
    @Min(1) @Max(9999) int blitz,
    @Min(1) @Max(9999) int bullet
){}
