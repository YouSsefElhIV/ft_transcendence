package com.ft_chess.ft_trans.records;

import com.ft_chess.ft_trans.annotation.StrongPassword;
import com.ft_chess.ft_trans.annotation.ValidUsername;
import com.ft_chess.ft_trans.exceptions.RefusingTermsException;
import com.ft_chess.ft_trans.exceptions.SimilarPasswordException;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegisterRecord(
    @NotBlank @ValidUsername  String username,
    @NotNull boolean accept,
    @NotBlank @Email String email,
    @NotBlank @StrongPassword String password,
    @NotBlank @Size(min=8, max=120) String confirmPassword)
{
    public RegisterRecord {
        if (password.equals(username) || password.equals(email))
            throw new SimilarPasswordException();
        if (accept == false) //Please accept the terms of user
        {
            System.out.println("innlksdhfkjsgkjdshgkjshgkjdshgfjhkfdgjfd");
            throw new RefusingTermsException("Please accept terms of use");
        }
    }
}
