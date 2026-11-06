package com.ft_chess.ft_trans.exceptions;

import org.springframework.http.HttpStatus;

// import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.ott.InvalidOneTimeTokenException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import jakarta.validation.ConstraintViolationException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;


@RestControllerAdvice
public class GlobalExceptioonHandler {

    @ExceptionHandler({MethodArgumentNotValidException.class, ConstraintViolationException.class})
    // public ResponseEntity<List<String>> MethodArgumentNotValidException(MethodArgumentNotValidException e){
    public ResponseEntity<String> MethodArgumentNotValidException(Exception e){
        //????????????????????????????????????????
        // List<String> errors = e.getBindingResult()
        //         .getFieldErrors()
        //         .stream()
        //         .map(fieldError -> fieldError.getDefaultMessage())
        //         .toList();
        //     return ResponseEntity.badRequest().body(errors);
        // System.out.println("1-- i have the message maybe is: " + e + "\n");
        // System.out.println("2-- i have the message maybe is: " + e.getBindingResult().getFieldError().getDefaultMessage());
        // if (e.getBindingResult().getFieldError().getDefaultMessage().equals("Invalid Username"))
        //     return ResponseEntity.badRequest().body("Invalid username");
        return ResponseEntity.badRequest().body("Error to be handled later since here 3 errors apply.");
    }

    
//the missing check from terms of use is handled here need to custom the error message later.
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<String> HttpMessageNotReadableException(HttpMessageNotReadableException e){
        return ResponseEntity.badRequest().body("Something is worong with the JSON provided");
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<String> HttpRequestMethodNotSupportedException(HttpRequestMethodNotSupportedException e){
        return ResponseEntity.badRequest().body("The HTTP method used is not supported for this API");
    }

    @ExceptionHandler(SimilarPasswordException.class)
    public ResponseEntity<String> SimilarPasswordException(SimilarPasswordException e){
        return ResponseEntity.badRequest().body("Don't use the username/email as password.");
    }

    @ExceptionHandler(InvalidOneTimeTokenException.class)
    public ResponseEntity<String> InvalidOneTimeTokenException(InvalidOneTimeTokenException e){
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid token");
    }
}
