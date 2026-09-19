package com.ft_chess.ft_trans.annotation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;


public class StrongPasswordCheck implements ConstraintValidator<StrongPassword, String>{  
    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isEmpty()) // non null || empty
            return false;
        if (value.length() < 8 || value.length() > 64) // between 7 and 65.
            return false;
    
        // contains one upper, lower, number && symbol.
        boolean hasNumber = false;
        boolean hasUpperCase = false;
        boolean hasLowerCase = false;
        boolean hasSymbol = false;

        for (int i = 0; i < value.length(); i++){

            char c = value.charAt(i);
            
            if ( (c >= 'a' && c <= 'z') )
                hasLowerCase = true;
            else if ( (c >= 'A' && c <= 'Z') )
                hasUpperCase = true;
            else if ( (c >= '0' && c <= '9') )
                hasNumber = true;
            else if ( c == '!' || c == '@' || c == '#' || c == '$' || c == '%' || c == '^' || c == '&' || c == '*'
                    || c == '(' || c == ')' || c == '_' || c == '-' || c == '+' || c == '=' || c == '?' || c == '/' )
                hasSymbol = true;
            else
                return false;

            i++;
        }

        if (hasLowerCase && hasUpperCase && hasNumber && hasSymbol)
            return true;
        else
            return false;
    }
}