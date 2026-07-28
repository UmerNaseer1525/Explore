package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "user_interest_profiles")
public class UserInterestProfileEntity {

    @Id
    @Column(length = 36)
    private String id;

    @Column(unique = true, nullable = false)
    private String userId;

    @Column(columnDefinition = "TEXT")
    private String quizAnswersJson;

    @Column(columnDefinition = "TEXT")
    private String interestsJson;

    private long completedAt;

    public UserInterestProfileEntity() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getQuizAnswersJson() { return quizAnswersJson; }
    public void setQuizAnswersJson(String quizAnswersJson) { this.quizAnswersJson = quizAnswersJson; }

    public String getInterestsJson() { return interestsJson; }
    public void setInterestsJson(String interestsJson) { this.interestsJson = interestsJson; }

    public long getCompletedAt() { return completedAt; }
    public void setCompletedAt(long completedAt) { this.completedAt = completedAt; }
}
