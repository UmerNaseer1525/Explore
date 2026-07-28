package com.example.demo.repository;

import com.example.demo.entity.UserInterestProfileEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserInterestProfileRepository extends JpaRepository<UserInterestProfileEntity, String> {
    Optional<UserInterestProfileEntity> findByUserId(String userId);
}
