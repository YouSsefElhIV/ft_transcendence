package com.ft_chess.ft_trans.exceptions;

import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.ott.InvalidOneTimeTokenException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;


@RestControllerAdvice
public class GlobalExceptioonHandler {


    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<String> MethodArgumentNotValidException(MethodArgumentNotValidException e){
        return ResponseEntity.badRequest().body("Missing field");
    }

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
        return ResponseEntity.badRequest().body("Invalid token");
    }
}
