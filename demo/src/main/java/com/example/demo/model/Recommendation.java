package com.example.demo.model;

import java.util.List;

public class Recommendation {
    private Long id;
    private String name;
    private String description;
    private String imageUrl;
    private String region;
    private Boolean featured;
    private List<String> interests;
    private List<String> matchedInterests;
    private int matchScore;

    public Recommendation() {}

    public Recommendation(Long id, String name, String description, String imageUrl,
            String region, Boolean featured, List<String> interests) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.imageUrl = imageUrl;
        this.region = region;
        this.featured = featured;
        this.interests = interests;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public Boolean getFeatured() { return featured; }
    public void setFeatured(Boolean featured) { this.featured = featured; }

    public List<String> getInterests() { return interests; }
    public void setInterests(List<String> interests) { this.interests = interests; }

    public List<String> getMatchedInterests() { return matchedInterests; }
    public void setMatchedInterests(List<String> matchedInterests) { this.matchedInterests = matchedInterests; }

    public int getMatchScore() { return matchScore; }
    public void setMatchScore(int matchScore) { this.matchScore = matchScore; }
}
