package com.example.demo.service;

import com.example.demo.model.BudgetCalculator;
import java.util.List;

public interface BudgetCalculatorService {
    BudgetCalculator createBudgetCalculation(BudgetCalculator calculator);
    BudgetCalculator getBudgetCalculationById(String calculatorId);
    List<BudgetCalculator> getBudgetCalculationsByUser(String userId);
    BudgetCalculator updateBudgetCalculation(String calculatorId, BudgetCalculator calculator);
    String deleteBudgetCalculation(String calculatorId);
    String deleteBudgetCalculationsByUser(String userId);
    BudgetCalculator calculateTemporaryBudget(BudgetCalculator calculator);
    List<BudgetCalculator> getAllBudgetCalculations();
    void saveTravelPlan(BudgetCalculator calculator);
    BudgetCalculator updateRating(String calculatorId, int rating);
}
