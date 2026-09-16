package com.ft_chess.ft_trans.annotation;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

/**
 * ValidUsername
 */
@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = ValidUsernameCheck.class)
public @interface ValidUsername {
    String message() default "Invalid Username";

	Class<?>[] groups() default { };

	Class<? extends Payload>[] payload() default { };
}
