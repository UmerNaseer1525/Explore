package com.example.demo.service;

import com.example.demo.entity.BudgetCalculationEntity;
import com.example.demo.entity.TravelHistoryEntity;
import com.example.demo.model.BudgetCalculator;
import com.example.demo.repository.BudgetCalculationRepository;
import com.example.demo.repository.TravelHistoryRepository;
import com.example.demo.util.EntityMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class BudgetCalculatorServiceImpl implements BudgetCalculatorService {

    private final BudgetCalculationRepository budgetRepository;
    private final TravelHistoryRepository travelHistoryRepository;

    @Autowired
    public BudgetCalculatorServiceImpl(BudgetCalculationRepository budgetRepository,
                                       TravelHistoryRepository travelHistoryRepository) {
        this.budgetRepository = budgetRepository;
        this.travelHistoryRepository = travelHistoryRepository;
    }

    @Override
    public BudgetCalculator createBudgetCalculation(BudgetCalculator calculator) {
        if (calculator.getCalculatorId() == null || calculator.getCalculatorId().isEmpty()) {
            calculator.setCalculatorId(UUID.randomUUID().toString());
        }
        calculator.setTotalBudget(calculateTotal(calculator));
        BudgetCalculationEntity entity = EntityMapper.toBudgetEntity(calculator);
        budgetRepository.save(entity);
        return calculator;
    }

    @Override
    public BudgetCalculator getBudgetCalculationById(String calculatorId) {
        BudgetCalculationEntity entity = budgetRepository.findById(calculatorId)
                .orElseThrow(() -> new IllegalArgumentException("Budget calculation not found with ID: " + calculatorId));
        return EntityMapper.toBudgetCalculator(entity);
    }

    @Override
    public List<BudgetCalculator> getBudgetCalculationsByUser(String userId) {
        return budgetRepository.findByUserIdOrderByCalculatorIdDesc(userId).stream()
                .map(EntityMapper::toBudgetCalculator)
                .collect(Collectors.toList());
    }

    @Override
    public BudgetCalculator updateBudgetCalculation(String calculatorId, BudgetCalculator calculator) {
        if (!budgetRepository.existsById(calculatorId)) {
            throw new IllegalArgumentException("Budget calculation not found with ID: " + calculatorId);
        }
        calculator.setCalculatorId(calculatorId);
        calculator.setTotalBudget(calculateTotal(calculator));
        budgetRepository.save(EntityMapper.toBudgetEntity(calculator));
        return calculator;
    }

    @Override
    public String deleteBudgetCalculation(String calculatorId) {
        if (!budgetRepository.existsById(calculatorId)) {
            throw new IllegalArgumentException("Budget calculation not found with ID: " + calculatorId);
        }
        budgetRepository.deleteById(calculatorId);
        return "Budget calculation with ID " + calculatorId + " deleted successfully";
    }

    @Override
    public String deleteBudgetCalculationsByUser(String userId) {
        budgetRepository.deleteByUserId(userId);
        return "All budget calculations for user " + userId + " have been deleted successfully.";
    }

    @Override
    public BudgetCalculator calculateTemporaryBudget(BudgetCalculator calculator) {
        calculator.setTotalBudget(calculateTotal(calculator));
        return calculator;
    }

    @Override
    public List<BudgetCalculator> getAllBudgetCalculations() {
        return budgetRepository.findAll().stream()
                .map(EntityMapper::toBudgetCalculator)
                .collect(Collectors.toList());
    }

    @Override
    public void saveTravelPlan(BudgetCalculator calculator) {
        createBudgetCalculation(calculator);

        TravelHistoryEntity history = new TravelHistoryEntity();
        history.setId(UUID.randomUUID().toString());
        history.setUserId(calculator.getUserId());
        history.setDestinationIds(calculator.getDestinationIds());
        history.setTripDurationDays(calculator.getTripDurationDays());
        history.setSubtotal(calculator.getTotalBudget());
        history.setStartDate(System.currentTimeMillis());
        travelHistoryRepository.save(history);
    }

    @Override
    public BudgetCalculator updateRating(String calculatorId, int rating) {
        BudgetCalculationEntity entity = budgetRepository.findById(calculatorId)
                .orElseThrow(() -> new IllegalArgumentException("Budget calculation not found with ID: " + calculatorId));
        entity.setRating(rating);
        budgetRepository.save(entity);
        return EntityMapper.toBudgetCalculator(entity);
    }

    private double calculateTotal(BudgetCalculator calculator) {
        return (calculator.getDailyAllowance() * calculator.getTripDurationDays())
                + calculator.getAccommodationCost()
                + calculator.getTransportCost()
                + calculator.getActivityCosts();
    }
}
