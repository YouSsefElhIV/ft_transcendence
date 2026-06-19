package com.ft_chess.ft_trans.services;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRecord(
    @NotBlank @Size(min=3, max=40) String username,
    @NotBlank @Email String email,
    @NotBlank @Size(min=8, max=120) String password,
    @NotBlank @Size(min=8, max=120) String confirmPassword)
{}

