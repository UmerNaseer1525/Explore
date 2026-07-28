package com.example.demo.repository;

import com.example.demo.entity.BudgetCalculationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BudgetCalculationRepository extends JpaRepository<BudgetCalculationEntity, String> {
    List<BudgetCalculationEntity> findByUserIdOrderByCalculatorIdDesc(String userId);
    void deleteByUserId(String userId);
}
