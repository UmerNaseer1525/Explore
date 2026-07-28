package com.example.demo.service;

import com.example.demo.entity.UserEntity;
import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.util.EntityMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;

    @Autowired
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll().stream()
                .map(EntityMapper::toUser)
                .collect(Collectors.toList());
    }

    public List<User> searchUsers(String searchTerm) {
        String lower = searchTerm.toLowerCase();
        return userRepository.findAll().stream()
                .filter(u -> (u.getName() != null && u.getName().toLowerCase().contains(lower))
                        || (u.getEmail() != null && u.getEmail().toLowerCase().contains(lower)))
                .map(EntityMapper::toUser)
                .collect(Collectors.toList());
    }

    public void deleteUser(String uid) {
        userRepository.deleteById(uid);
    }

    public User toggleUserStatus(String uid) {
        UserEntity entity = userRepository.findById(uid)
                .orElseThrow(() -> new RuntimeException("User not found"));
        String newRole = "Active".equals(entity.getRole()) ? "Inactive" : "Active";
        entity.setRole(newRole);
        userRepository.save(entity);
        return EntityMapper.toUser(entity);
    }

    public User updateUser(String uid, User updatedUser) {
        UserEntity entity = userRepository.findById(uid)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (updatedUser.getName() != null) entity.setName(updatedUser.getName());
        if (updatedUser.getEmail() != null) entity.setEmail(updatedUser.getEmail());
        if (updatedUser.getAge() != null) entity.setAge(updatedUser.getAge());
        if (updatedUser.getRole() != null) entity.setRole(updatedUser.getRole());
        userRepository.save(entity);
        return EntityMapper.toUser(entity);
    }
}
