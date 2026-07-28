package com.example.demo.repository;

import com.example.demo.entity.TravelHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TravelHistoryRepository extends JpaRepository<TravelHistoryEntity, String> {
    List<TravelHistoryEntity> findByUserIdOrderByStartDateDesc(String userId);
}
