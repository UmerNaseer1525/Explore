package com.example.demo.model;

import java.util.List;

public class UserRecommendationHistory {
    private String id;
    private String userId;
    private Long recommendationId;
    private String name;
    private String description;
    private String region;
    private String imageUrl;
    private List<String> matchedInterests;
    private long createdAt;

    public UserRecommendationHistory() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public Long getRecommendationId() { return recommendationId; }
    public void setRecommendationId(Long recommendationId) { this.recommendationId = recommendationId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public List<String> getMatchedInterests() { return matchedInterests; }
    public void setMatchedInterests(List<String> matchedInterests) { this.matchedInterests = matchedInterests; }

    public long getCreatedAt() { return createdAt; }
    public void setCreatedAt(long createdAt) { this.createdAt = createdAt; }
}
