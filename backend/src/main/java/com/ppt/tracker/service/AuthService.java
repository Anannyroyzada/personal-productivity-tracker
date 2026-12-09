package com.ppt.tracker.service;

import com.ppt.tracker.dto.auth.AuthResponse;
import com.ppt.tracker.dto.auth.UserDto;
import com.ppt.tracker.dto.login.LoginRequest;
import com.ppt.tracker.dto.register.RegisterRequest;
import com.ppt.tracker.exception.AuthException;
import com.ppt.tracker.exception.ValidationException;
import com.ppt.tracker.model.AppUser;
import com.ppt.tracker.repository.UserRepository;
import com.ppt.tracker.security.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.EnumSet;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (isBlank(request.getUsername()) || isBlank(request.getEmail()) || isBlank(request.getPassword())) {
            throw new ValidationException("Username, email and password are required");
        }
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new ValidationException("Passwords do not match");
        }
        if (userRepository.findByUsername(request.getUsername()) != null) {
            throw new ValidationException("Username is already taken");
        }
        if (userRepository.findByEmail(request.getEmail()) != null) {
            throw new ValidationException("Email is already registered");
        }

        AppUser user = new AppUser();
        user.setUsername(request.getUsername().trim());
        user.setEmail(request.getEmail().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setEnabled(true);
        user.setCreatedAt(LocalDateTime.now());
        user.setAuthorities(EnumSet.of(AppUser.Authority.USER));

        AppUser saved = userRepository.save(user);

        String token = jwtUtil.generateToken(saved.getUsername());
        return buildAuthResponse(token, saved);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        if (isBlank(request.getUsername()) || isBlank(request.getPassword())) {
            throw new ValidationException("Username and password are required");
        }

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );
        } catch (AuthenticationException ex) {
            throw new AuthException("Invalid username or password");
        }

        AppUser user = userRepository.findByUsername(request.getUsername());
        if (user == null) {
            throw new AuthException("Invalid username or password");
        }

        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getUsername());
        return buildAuthResponse(token, user);
    }

    private AuthResponse buildAuthResponse(String token, AppUser user) {
        UserDto userDto = new UserDto();
        userDto.setId(user.getId());
        userDto.setUsername(user.getUsername());
        userDto.setEmail(user.getEmail());
        userDto.setCreatedAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null);

        AuthResponse response = new AuthResponse();
        response.setAccessToken(token);
        response.setTokenType("Bearer");
        response.setExpiresIn(jwtUtil.getExpirationMs());
        response.setUserDto(userDto);
        return response;
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
