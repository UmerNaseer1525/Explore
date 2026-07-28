package com.example.demo.service;

import com.example.demo.entity.SafetyDataEntity;
import com.example.demo.model.SafetyGuideline;
import com.example.demo.repository.SafetyDataRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class SafetyGuidelineManager {

    private static final String SAFETY_ID = "safetyData";

    private final SafetyDataRepository safetyDataRepository;
    private final ObjectMapper objectMapper;

    @Autowired
    public SafetyGuidelineManager(SafetyDataRepository safetyDataRepository, ObjectMapper objectMapper) {
        this.safetyDataRepository = safetyDataRepository;
        this.objectMapper = objectMapper;
    }

    public void updateSafetyGuidelines(SafetyGuideline safetyGuideline) {
        try {
            String json = objectMapper.writeValueAsString(safetyGuideline);
            safetyDataRepository.save(new SafetyDataEntity(json));
        } catch (Exception e) {
            throw new RuntimeException("Failed to save safety guidelines", e);
        }
    }

    public SafetyGuideline getSafetyGuidelines() {
        try {
            return safetyDataRepository.findById(SAFETY_ID)
                    .map(entity -> {
                        try {
                            return objectMapper.readValue(entity.getJsonData(), SafetyGuideline.class);
                        } catch (Exception e) {
                            throw new RuntimeException("Failed to parse safety guidelines", e);
                        }
                    })
                    .orElseGet(this::defaultSafetyGuidelines);
        } catch (Exception e) {
            return defaultSafetyGuidelines();
        }
    }

    private SafetyGuideline defaultSafetyGuidelines() {
        SafetyGuideline sg = new SafetyGuideline();
        sg.setGuidelines(java.util.Map.of(
                "General", java.util.List.of("Stay aware of your surroundings", "Keep copies of important documents"),
                "Health", java.util.List.of("Drink bottled water", "Use mosquito repellent in rural areas")
        ));
        SafetyGuideline.EmergencyContact contact = new SafetyGuideline.EmergencyContact();
        contact.setId("1");
        contact.setTitle("Rescue 1122");
        contact.setNumber("1122");
        sg.setEmergencyContacts(java.util.List.of(contact));
        return sg;
    }
}
