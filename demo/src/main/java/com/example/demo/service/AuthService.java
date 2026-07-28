package com.example.demo.service;

import com.example.demo.model.User;

public interface AuthService {
    User signUp(User user) throws Exception;
    User login(String email, String password) throws Exception;
    User getUserData(String uid) throws Exception;
    String generateToken(User user);
}
