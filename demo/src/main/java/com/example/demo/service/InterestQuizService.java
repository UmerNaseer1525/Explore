package com.example.demo.service;

import com.example.demo.model.QuizQuestion;
import com.example.demo.model.QuizSubmission;
import com.example.demo.model.Recommendation;

import java.util.List;
import java.util.Map;

public interface InterestQuizService {
    List<QuizQuestion> getQuestions();
    Map<String, Object> submitQuiz(QuizSubmission submission) throws Exception;
    boolean hasCompletedQuiz(String userId);
    List<Recommendation> getRecommendationsForUser(String userId);
    List<com.example.demo.model.UserRecommendationHistory> getRecommendationHistory(String userId);
}
