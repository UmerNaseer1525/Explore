package com.example.demo.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "recommendations")
public class RecommendationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(length = 2000)
    private String description;

    private String imageUrl;
    private String region;
    private Boolean featured;

    @ElementCollection
    @CollectionTable(name = "recommendation_interests", joinColumns = @JoinColumn(name = "recommendation_id"))
    @Column(name = "interest")
    private List<String> interests = new ArrayList<>();

    public RecommendationEntity() {}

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
    public void setInterests(List<String> interests) { this.interests = interests != null ? interests : new ArrayList<>(); }
}
