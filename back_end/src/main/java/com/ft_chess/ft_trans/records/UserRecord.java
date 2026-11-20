package com.ft_chess.ft_trans.records;

import java.util.Date;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;


public record UserRecord(
    @NotBlank String username,
    @NotBlank String email,
    @NotBlank String oauthProvider,
    @NotBlank String role,
    @NotNull Date joiningDate,
    @NotBlank boolean isSetup,
    @NotBlank boolean isBanned,
    Date suspendTime,
    double rapidElo,
    double blitzElo,
    double bulletElo
) {}
