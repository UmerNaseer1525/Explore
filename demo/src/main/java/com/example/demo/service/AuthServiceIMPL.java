package com.example.demo.service;

import com.example.demo.config.JwtUtil;
import com.example.demo.entity.UserEntity;
import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.util.EntityMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AuthServiceIMPL implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Autowired
    public AuthServiceIMPL(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public User signUp(User user) throws Exception {
        if (user.getEmail() == null || user.getPassword() == null) {
            throw new Exception("Email and password are required");
        }
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new Exception("Email already registered");
        }

        user.setUid(UUID.randomUUID().toString());
        if (user.getRole() == null || user.getRole().isEmpty()) {
            user.setRole("user");
        }
        if ("admin@gmail.com".equalsIgnoreCase(user.getEmail())) {
            user.setRole("admin");
        }

        UserEntity entity = EntityMapper.toUserEntity(user, passwordEncoder.encode(user.getPassword()));
        userRepository.save(entity);
        user.setPassword(null);
        return user;
    }

    @Override
    public User login(String email, String password) throws Exception {
        UserEntity entity = userRepository.findByEmail(email)
                .orElseThrow(() -> new Exception("User not found"));

        if (!passwordEncoder.matches(password, entity.getPasswordHash())) {
            throw new Exception("Invalid password");
        }

        return EntityMapper.toUser(entity);
    }

    @Override
    public User getUserData(String uid) throws Exception {
        UserEntity entity = userRepository.findById(uid)
                .orElseThrow(() -> new Exception("User not found"));
        return EntityMapper.toUser(entity);
    }

    @Override
    public String generateToken(User user) {
        return jwtUtil.generateToken(user.getUid(), user.getEmail(), user.getRole());
    }
}
