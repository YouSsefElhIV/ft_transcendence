package com.ft_chess.ft_trans.records;

import java.util.Date;

import com.ft_chess.ft_trans.annotation.ValidUsername;

import jakarta.validation.constraints.NotBlank;

public record SuspendRecord(
    @NotBlank @ValidUsername String username,
    Date suspendTime
) 
{}
