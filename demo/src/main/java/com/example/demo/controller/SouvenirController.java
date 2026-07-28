package com.example.demo.controller;

import com.example.demo.model.Souvenir;
import com.example.demo.service.SouvenirManager;
import com.example.demo.service.SouvenirViewer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/souvenirs")
@CrossOrigin(origins = "http://localhost:3000")
public class SouvenirController {

    @Autowired
    private SouvenirViewer souvenirViewer;

    @Autowired
    private SouvenirManager souvenirManager;

    @GetMapping
    public List<Souvenir> getAllSouvenirs(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String province,
            @RequestParam(required = false) String category) {

        List<Souvenir> souvenirs = souvenirManager.getAllSouvenirs();

        if (search != null && !search.isEmpty()) {
            souvenirs = souvenirViewer.searchSouvenirs(souvenirs, search);
        }

        if ((province != null && !province.isEmpty()) || (category != null && !category.isEmpty())) {
            souvenirs = souvenirViewer.filterByProvinceAndCategory(souvenirs, province, category);
        }

        return souvenirs;
    }

    @PostMapping
    public void addSouvenir(@RequestBody Souvenir souvenir) {
        souvenirManager.addSouvenir(souvenir);
    }

    @DeleteMapping("/{name}")
    public void removeSouvenir(@PathVariable String name) {
        souvenirManager.removeSouvenir(name);
    }

    @GetMapping("/tags")
    public List<String> getAllTags() {
        List<String> tags = new ArrayList<>();
        for (Souvenir souvenir : souvenirManager.getAllSouvenirs()) {
            if (souvenir.getTags() != null) {
                for (String tag : souvenir.getTags()) {
                    if (!tags.contains(tag)) {
                        tags.add(tag);
                    }
                }
            }
        }
        return tags;
    }
}
