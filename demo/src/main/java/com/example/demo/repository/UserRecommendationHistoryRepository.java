package com.example.demo.repository;

import com.example.demo.entity.UserRecommendationHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserRecommendationHistoryRepository extends JpaRepository<UserRecommendationHistoryEntity, String> {
    List<UserRecommendationHistoryEntity> findByUserIdOrderByCreatedAtDesc(String userId);
    List<UserRecommendationHistoryEntity> findTop4ByUserIdOrderByCreatedAtDesc(String userId);
}
