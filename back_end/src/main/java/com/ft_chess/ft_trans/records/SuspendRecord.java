package com.ft_chess.ft_trans.records;

import java.util.Date;

import com.ft_chess.ft_trans.annotation.ValidUsername;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record SuspendRecord(
    @NotBlank @ValidUsername String username,
    @NotNull Date suspendTime
) 
{}
