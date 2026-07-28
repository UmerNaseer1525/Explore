package com.example.demo.controller;

import com.example.demo.model.Recommendation;
import com.example.demo.service.InterestQuizService;
import com.example.demo.service.RecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
@CrossOrigin(origins = "http://localhost:3000")
public class RecommendationController {

    private final RecommendationService recommendationService;
    private final InterestQuizService interestQuizService;

    @Autowired
    public RecommendationController(RecommendationService recommendationService,
                                    InterestQuizService interestQuizService) {
        this.recommendationService = recommendationService;
        this.interestQuizService = interestQuizService;
    }

    @GetMapping
    public ResponseEntity<List<Recommendation>> getAllRecommendations() {
        return ResponseEntity.ok(recommendationService.getAllRecommendations());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserRecommendations(@PathVariable String userId) {
        List<Recommendation> recs = interestQuizService.getRecommendationsForUser(userId);
        if (recs.isEmpty()) {
            return ResponseEntity.ok(recommendationService.getTopRecommendations(4));
        }
        return ResponseEntity.ok(recs);
    }

    @GetMapping("/history/{userId}")
    public ResponseEntity<?> getRecommendationHistory(@PathVariable String userId) {
        return ResponseEntity.ok(interestQuizService.getRecommendationHistory(userId));
    }

    @GetMapping("/top/{limit}")
    public ResponseEntity<List<Recommendation>> getTopRecommendations(@PathVariable int limit) {
        return ResponseEntity.ok(recommendationService.getTopRecommendations(limit));
    }

    @PostMapping
    public ResponseEntity<Recommendation> addRecommendation(@RequestBody Recommendation recommendation) {
        return ResponseEntity.ok(recommendationService.addRecommendation(recommendation));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Recommendation> updateRecommendation(@PathVariable Long id,
            @RequestBody Recommendation recommendation) {
        Recommendation updated = recommendationService.updateRecommendation(id, recommendation);
        if (updated == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecommendation(@PathVariable Long id) {
        recommendationService.deleteRecommendation(id);
        return ResponseEntity.noContent().build();
    }
}
