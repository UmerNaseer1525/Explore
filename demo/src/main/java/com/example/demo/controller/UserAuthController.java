package com.example.demo.controller;

import com.example.demo.config.JwtUtil;
import com.example.demo.model.User;
import com.example.demo.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class UserAuthController {
    private static final Logger logger = LoggerFactory.getLogger(UserAuthController.class);

    @Autowired
    private AuthService authService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String password = payload.get("password");
        logger.info("Login attempt for email: {}", email);

        try {
            if (email == null || password == null) {
                return ResponseEntity.status(401).body(Map.of(
                    "status", "error",
                    "message", "Email and password are required"
                ));
            }

            User user = authService.login(email, password);
            String token = authService.generateToken(user);

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("user", user);
            response.put("token", token);
            response.put("message", "Login successful");

            logger.info("Login successful for user: {}", user.getUid());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Login error for email {}: {}", email, e.getMessage());
            return ResponseEntity.status(401).body(Map.of(
                "status", "error",
                "message", e.getMessage()
            ));
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody User user) {
        logger.info("Signup attempt for email: {}", user.getEmail());
        try {
            User createdUser = authService.signUp(user);
            String token = authService.generateToken(createdUser);

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("user", createdUser);
            response.put("token", token);
            response.put("message", "Signup successful");

            logger.info("Signup successful for user: {}", createdUser.getUid());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Signup error: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(createErrorResponse(e));
        }
    }

    @GetMapping("/user/{uid}")
    public ResponseEntity<?> getUser(@PathVariable String uid,
                                     @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("Get user data request for UID: {}", uid);
        try {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                if (!jwtUtil.validateToken(token)) {
                    return ResponseEntity.status(401).body(Map.of(
                        "status", "error",
                        "message", "Invalid token"
                    ));
                }
                String tokenUid = jwtUtil.getUidFromToken(token);
                if (!tokenUid.equals(uid) && !isAdmin(jwtUtil.parseToken(token).get("email", String.class))) {
                    return ResponseEntity.status(403).body(Map.of(
                        "status", "error",
                        "message", "Unauthorized access to user data"
                    ));
                }
            }

            User user = authService.getUserData(uid);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            logger.error("Error retrieving user data: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(createErrorResponse(e));
        }
    }

    private boolean isAdmin(String email) {
        return email != null && (email.equalsIgnoreCase("admin@gmail.com")
                || email.toLowerCase().contains("admin"));
    }

    private Map<String, String> createErrorResponse(Exception e) {
        Map<String, String> error = new HashMap<>();
        error.put("status", "error");
        error.put("message", e.getMessage());
        return error;
    }
}
