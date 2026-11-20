package com.ft_chess.ft_trans.exceptions;

import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

// import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.ott.InvalidOneTimeTokenException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import jakarta.validation.ConstraintViolationException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;


@RestControllerAdvice
public class GlobalExceptioonHandler {

    @ExceptionHandler({MethodArgumentNotValidException.class, ConstraintViolationException.class})
    public ResponseEntity<String> MethodArgumentNotValidException(Exception e){
        return ResponseEntity.badRequest().body("Invalid request data.");
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<String> HttpMessageNotReadableException(HttpMessageNotReadableException e){
        return ResponseEntity.badRequest().body("Something is wrong with the JSON provided");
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
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid token.");
    }

    @ExceptionHandler(MissingEloException.class)
    public ResponseEntity<String> MissingEloException(Exception e){
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Missing elo for that user");
    }

    @ExceptionHandler(UsernameNotFoundException.class)
    public ResponseEntity<String> UsernameNotFoundException(Exception e){
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
    }
}
