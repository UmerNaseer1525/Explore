package com.example.demo.controller;

import com.example.demo.model.SafetyGuideline;
import com.example.demo.service.SafetyGuidelineManager;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/safety")
@CrossOrigin(origins = "http://localhost:3000")
public class SafetyGuidelineController {

    @Autowired
    private SafetyGuidelineManager safetyGuidelineManager;

    @GetMapping
    public SafetyGuideline getSafetyGuidelines() {
        return safetyGuidelineManager.getSafetyGuidelines();
    }

    @PostMapping
    public void updateSafetyGuidelines(@RequestBody SafetyGuideline safetyGuideline) {
        safetyGuidelineManager.updateSafetyGuidelines(safetyGuideline);
    }
}
