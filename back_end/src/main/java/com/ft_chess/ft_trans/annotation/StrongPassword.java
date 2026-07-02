package com.ft_chess.ft_trans.annotation;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;


@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = StrongPasswordCheck.class)
public @interface StrongPassword {
    String message() default "Weak password";

	Class<?>[] groups() default { };

	Class<? extends Payload>[] payload() default { };
}
