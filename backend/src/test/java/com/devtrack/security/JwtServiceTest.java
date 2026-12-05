package com.devtrack.security;

import com.devtrack.entity.User;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private static final String SECRET =
            "ZGV2dHJhY2stZGV2ZWxvcG1lbnQtc2VjcmV0LWtleS1jaGFuZ2UtbWUtaW4tcHJvZHVjdGlvbg==";

    private final User user = new User("Ana", "ana@devtrack.com", "hash");

    @Test
    void generatedTokenCarriesTheUserEmail() {
        JwtService service = new JwtService(SECRET, 60);

        String token = service.generateToken(user);

        assertThat(service.extractSubject(token)).contains("ana@devtrack.com");
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService service = new JwtService(SECRET, 60);

        String token = service.generateToken(user) + "x";

        assertThat(service.extractSubject(token)).isEmpty();
    }

    @Test
    void expiredTokenIsRejected() {
        JwtService service = new JwtService(SECRET, -1);

        String token = service.generateToken(user);

        assertThat(service.extractSubject(token)).isEmpty();
    }

    @Test
    void garbageIsRejected() {
        JwtService service = new JwtService(SECRET, 60);

        assertThat(service.extractSubject("isso-nao-e-um-jwt")).isEmpty();
    }
}
