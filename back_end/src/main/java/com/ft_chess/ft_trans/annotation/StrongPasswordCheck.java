package com.ft_chess.ft_trans.annotation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class StrongPasswordCheck implements ConstraintValidator<StrongPassword, String>{  
    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        System.out.println("it does enter the password being checked is " + value);
        if (value != null && !value.isEmpty() && value.length() > 8 && value.length() < 64 &&
            value.matches(".*[A-Z]+.*") &&
            value.matches(".*[a-z]+.*") && 
            value.matches(".*[0-9]+.*") &&
            value.matches(".*[!@#$%^&*()_+=?/\\-].*"))
            return true;
        return false;
    }
}
