package com.ft_chess.ft_trans.annotation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;


public class ValidUsernameCheck implements ConstraintValidator<ValidUsername, String>{  
    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        
        if (value == null || value.isEmpty()) // non null || empty
            return false;
        if (value.length() < 3 || value.length() > 20) // between 2 and 21.
            return false;

        if ( !(value.charAt(0) >= 'a' && value.charAt(0) <= 'z') && !(value.charAt(0) >= 'A' && value.charAt(0) <= 'Z'))
            return false; // start with letters only.

        // contains only letters, numbers, '-', '_'
        for (int i = 0; i < value.length(); i++){
            
            char c = value.charAt(i);
            if ( !(c >= 'a' && c <= 'z') && !(c >= 'A' && c <= 'Z')
                && !(c >= '0' && c <= '9')
                && c != '-' && c != '_')
                    return false;
            i++;
        }

        // restricted names, better if its a list and i check that list for better code in the future.
        if (value.toLowerCase().equals("admin") || value.toLowerCase().equals("support") || value.toLowerCase().equals("root"))
            return false;

        return true;
    }
}
