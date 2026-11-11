package com.ft_chess.ft_trans.records;

import jakarta.validation.constraints.NotBlank;
import com.ft_chess.ft_trans.annotation.StrongPassword;
import com.ft_chess.ft_trans.annotation.ValidUsername;

public record ChangeUsernameRecord (
    @NotBlank @ValidUsername String username,
    @NotBlank @StrongPassword String password
){}
