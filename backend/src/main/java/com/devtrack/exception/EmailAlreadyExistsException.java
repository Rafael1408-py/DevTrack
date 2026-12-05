package com.devtrack.exception;

public class EmailAlreadyExistsException extends RuntimeException {

    public EmailAlreadyExistsException(String email) {
        super("Já existe uma conta cadastrada com o e-mail " + email);
    }
}
