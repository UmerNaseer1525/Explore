package com.example.demo.controller;

import com.example.demo.model.QuizSubmission;
import com.example.demo.service.InterestQuizService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/quiz")
@CrossOrigin(origins = "http://localhost:3000")
public class InterestQuizController {

    private final InterestQuizService interestQuizService;

    @Autowired
    public InterestQuizController(InterestQuizService interestQuizService) {
        this.interestQuizService = interestQuizService;
    }

    @GetMapping("/questions")
    public ResponseEntity<?> getQuestions() {
        return ResponseEntity.ok(interestQuizService.getQuestions());
    }

    @PostMapping("/submit")
    public ResponseEntity<?> submitQuiz(@RequestBody QuizSubmission submission) {
        try {
            Map<String, Object> result = interestQuizService.submitQuiz(submission);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "status", "error",
                "message", e.getMessage()
            ));
        }
    }

    @GetMapping("/status/{userId}")
    public ResponseEntity<?> getQuizStatus(@PathVariable String userId) {
        boolean completed = interestQuizService.hasCompletedQuiz(userId);
        return ResponseEntity.ok(Map.of("quizCompleted", completed));
    }
}
