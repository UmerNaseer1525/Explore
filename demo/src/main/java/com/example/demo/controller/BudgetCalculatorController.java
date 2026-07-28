package com.example.demo.controller;

import com.example.demo.model.BudgetCalculator;
import com.example.demo.service.BudgetCalculatorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/budget-calculations")
@CrossOrigin(origins = "http://localhost:3000")
public class BudgetCalculatorController {

    @Autowired
    private BudgetCalculatorService budgetCalculatorService;

    @PostMapping
    public ResponseEntity<?> createBudgetCalculation(@RequestBody BudgetCalculator calculator) {
        try {
            BudgetCalculator created = budgetCalculatorService.createBudgetCalculation(calculator);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error creating budget calculation: " + e.getMessage());
        }
    }

    @GetMapping("/{calculatorId}")
    public ResponseEntity<?> getBudgetCalculation(@PathVariable String calculatorId) {
        try {
            BudgetCalculator calculator = budgetCalculatorService.getBudgetCalculationById(calculatorId);
            return ResponseEntity.ok(calculator);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error retrieving budget calculation: " + e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getBudgetCalculationsByUser(@PathVariable String userId) {
        try {
            List<BudgetCalculator> calculations = budgetCalculatorService.getBudgetCalculationsByUser(userId);
            return ResponseEntity.ok(calculations);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error retrieving user's budget calculations: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllBudgetCalculations() {
        try {
            return ResponseEntity.ok(budgetCalculatorService.getAllBudgetCalculations());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error fetching budget calculations: " + e.getMessage());
        }
    }

    @PutMapping("/{calculatorId}")
    public ResponseEntity<?> updateBudgetCalculation(
            @PathVariable String calculatorId,
            @RequestBody BudgetCalculator calculator) {
        try {
            BudgetCalculator updated = budgetCalculatorService.updateBudgetCalculation(calculatorId, calculator);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error updating budget calculation: " + e.getMessage());
        }
    }

    @DeleteMapping("/{calculatorId}")
    public ResponseEntity<?> deleteBudgetCalculation(@PathVariable String calculatorId) {
        try {
            String result = budgetCalculatorService.deleteBudgetCalculation(calculatorId);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error deleting budget calculation: " + e.getMessage());
        }
    }

    @DeleteMapping("/user/{userId}")
    public ResponseEntity<?> deleteBudgetCalculationsByUser(@PathVariable String userId) {
        try {
            String result = budgetCalculatorService.deleteBudgetCalculationsByUser(userId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error deleting user's budget calculations: " + e.getMessage());
        }
    }

    @PostMapping("/calculate")
    public ResponseEntity<?> calculateTemporaryBudget(@RequestBody BudgetCalculator calculator) {
        try {
            return ResponseEntity.ok(budgetCalculatorService.calculateTemporaryBudget(calculator));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error calculating budget: " + e.getMessage());
        }
    }

    @PostMapping("/save-travel-plan")
    public ResponseEntity<?> saveTravelPlan(@RequestBody BudgetCalculator calculator) {
        try {
            budgetCalculatorService.saveTravelPlan(calculator);
            return ResponseEntity.status(HttpStatus.CREATED).body("Travel plan saved successfully!");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error saving travel plan: " + e.getMessage());
        }
    }
}

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
class LegacyApiController {

    @Autowired
    private BudgetCalculatorService budgetCalculatorService;

    @PostMapping("/budget")
    public ResponseEntity<?> saveBudget(@RequestBody BudgetCalculator calculator) {
        try {
            BudgetCalculator created = budgetCalculatorService.createBudgetCalculation(calculator);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error saving budget: " + e.getMessage());
        }
    }

    @PostMapping("/ratings")
    public ResponseEntity<?> submitRating(@RequestBody Map<String, Object> payload) {
        try {
            String calculatorId = (String) payload.get("calculatorId");
            int rating = payload.get("rating") instanceof Integer
                    ? (Integer) payload.get("rating")
                    : Integer.parseInt(payload.get("rating").toString());
            BudgetCalculator updated = budgetCalculatorService.updateRating(calculatorId, rating);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error submitting rating: " + e.getMessage());
        }
    }

    @GetMapping("/saved-travel-plans")
    public ResponseEntity<?> getSavedTravelPlans(@RequestParam(required = false) String userId) {
        try {
            if (userId != null) {
                return ResponseEntity.ok(budgetCalculatorService.getBudgetCalculationsByUser(userId));
            }
            return ResponseEntity.ok(budgetCalculatorService.getAllBudgetCalculations());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error fetching saved travel plans: " + e.getMessage());
        }
    }
}
