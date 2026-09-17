package com.ft_chess.ft_trans.annotation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class ValidUsernameCheck implements ConstraintValidator<ValidUsername, String>{  
    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value != null && !value.isEmpty() && value.length() > 2 && value.length() < 20 &&
            value.matches(".*[a-z]+.*") && 
            value.matches(".*[0-9].*") &&
            value.matches(".*[_-].*") &&
            (value.startsWith(".*[a-z]+.*") || value.startsWith(".*[A-Z]+.*")) &&
            !value.toLowerCase().equals("admin") && !value.toLowerCase().equals("support") && !value.toLowerCase().equals("root"))
            return true;
        System.out.println("nop something is wrong with " + value);
        return false;
    }
}
// ^(?=.*[a-z])(?=.*\\d)(?=.*_)[A-Za-z0-9_]