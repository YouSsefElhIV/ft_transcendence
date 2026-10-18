package com.ft_chess.ft_trans.records;

import java.util.Date;

import jakarta.validation.constraints.NotBlank;


public record UserRecord(
    @NotBlank String username,
    @NotBlank String email,
    @NotBlank String oauthProvider,
    @NotBlank String image,
    @NotBlank String role,
    @NotBlank Date joiningDate,
    @NotBlank boolean isSetup,
    @NotBlank boolean isBanned,
    Date suspendTime,
    double rapidElo,
    double blitzElo,
    double bulletElo
) {}
