package com.example.demo.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "user_recommendation_history")
public class UserRecommendationHistoryEntity {

    @Id
    @Column(length = 36)
    private String id;

    private String userId;
    private Long recommendationId;
    private String name;

    @Column(length = 2000)
    private String description;

    private String region;
    private String imageUrl;

    @ElementCollection
    @CollectionTable(name = "history_matched_interests", joinColumns = @JoinColumn(name = "history_id"))
    @Column(name = "interest")
    private List<String> matchedInterests = new ArrayList<>();

    private long createdAt;

    public UserRecommendationHistoryEntity() {}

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
    public void setMatchedInterests(List<String> matchedInterests) { this.matchedInterests = matchedInterests != null ? matchedInterests : new ArrayList<>(); }

    public long getCreatedAt() { return createdAt; }
    public void setCreatedAt(long createdAt) { this.createdAt = createdAt; }
}
