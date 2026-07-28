package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "safety_data")
public class SafetyDataEntity {

    @Id
    private String id = "safetyData";

    @Column(columnDefinition = "TEXT")
    private String jsonData;

    public SafetyDataEntity() {}

    public SafetyDataEntity(String jsonData) {
        this.jsonData = jsonData;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getJsonData() { return jsonData; }
    public void setJsonData(String jsonData) { this.jsonData = jsonData; }
}
