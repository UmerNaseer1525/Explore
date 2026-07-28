package com.example.demo.controller;

import com.example.demo.model.TravelHistory;
import com.example.demo.service.TravelHistoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/travel-histories")
@CrossOrigin(origins = "http://localhost:3000")
public class TravelHistoryController {

    @Autowired
    private TravelHistoryService travelHistoryService;

    @GetMapping
    public ResponseEntity<?> getAllTravelHistories() {
        try {
            return ResponseEntity.ok(travelHistoryService.getAllTravelHistories());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error retrieving travel histories: " + e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<?> createTravelHistory(@RequestBody TravelHistory history) {
        try {
            TravelHistory createdHistory = travelHistoryService.createTravelHistory(history);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdHistory);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error creating travel history: " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getTravelHistoryById(@PathVariable String id) {
        try {
            TravelHistory history = travelHistoryService.getTravelHistoryById(id);
            return ResponseEntity.ok(history);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error retrieving travel history: " + e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getTravelHistoriesByUser(@PathVariable String userId) {
        try {
            List<TravelHistory> histories = travelHistoryService.getTravelHistoriesByUser(userId);
            return ResponseEntity.ok(histories);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error retrieving user's travel histories: " + e.getMessage());
        }
    }

    @GetMapping("/user/{userId}/recent")
    public ResponseEntity<?> getRecentTravelHistories(
            @PathVariable String userId,
            @RequestParam(defaultValue = "3") int limit) {
        try {
            List<TravelHistory> histories = travelHistoryService.getRecentTravelHistories(userId, limit);
            return ResponseEntity.ok(histories);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error retrieving recent travel histories: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateTravelHistory(
            @PathVariable String id,
            @RequestBody TravelHistory history) {
        try {
            TravelHistory updatedHistory = travelHistoryService.updateTravelHistory(id, history);
            return ResponseEntity.ok(updatedHistory);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error updating travel history: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTravelHistory(@PathVariable String id) {
        try {
            String result = travelHistoryService.deleteTravelHistory(id);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error deleting travel history: " + e.getMessage());
        }
    }
}
