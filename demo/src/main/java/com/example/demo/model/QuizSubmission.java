package com.example.demo.model;

import java.util.List;

public class QuizSubmission {
    private String userId;
    private List<QuizAnswer> answers;

    public QuizSubmission() {}

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public List<QuizAnswer> getAnswers() { return answers; }
    public void setAnswers(List<QuizAnswer> answers) { this.answers = answers; }
}
