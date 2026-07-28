package com.example.demo.service;

import com.example.demo.entity.RecommendationEntity;
import com.example.demo.model.Recommendation;
import com.example.demo.repository.RecommendationRepository;
import com.example.demo.util.EntityMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RecommendationServiceIMPL implements RecommendationService {

    private final RecommendationRepository recommendationRepository;

    @Autowired
    public RecommendationServiceIMPL(RecommendationRepository recommendationRepository) {
        this.recommendationRepository = recommendationRepository;
    }

    @Override
    public List<Recommendation> getAllRecommendations() {
        return recommendationRepository.findAll().stream()
                .map(EntityMapper::toRecommendation)
                .collect(Collectors.toList());
    }

    @Override
    public List<Recommendation> getRecommendationsByInterests(List<String> interests) {
        if (interests == null || interests.isEmpty()) {
            return getTopRecommendations(4);
        }
        return recommendationRepository.findAll().stream()
                .map(entity -> {
                    Recommendation rec = EntityMapper.toRecommendation(entity);
                    long matchCount = entity.getInterests().stream()
                            .filter(interests::contains)
                            .count();
                    rec.setMatchScore((int) matchCount);
                    return rec;
                })
                .sorted(Comparator.comparingInt(Recommendation::getMatchScore).reversed())
                .limit(4)
                .collect(Collectors.toList());
    }

    @Override
    public List<Recommendation> getTopRecommendations(int limit) {
        return recommendationRepository.findAll().stream()
                .sorted(Comparator.comparing(RecommendationEntity::getFeatured, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(RecommendationEntity::getId, Comparator.reverseOrder()))
                .limit(limit)
                .map(EntityMapper::toRecommendation)
                .collect(Collectors.toList());
    }

    @Override
    public Recommendation addRecommendation(Recommendation recommendation) {
        RecommendationEntity entity = EntityMapper.toRecommendationEntity(recommendation);
        entity.setId(null);
        RecommendationEntity saved = recommendationRepository.save(entity);
        return EntityMapper.toRecommendation(saved);
    }

    @Override
    public Recommendation updateRecommendation(Long id, Recommendation updatedRecommendation) {
        if (!recommendationRepository.existsById(id)) {
            return null;
        }
        updatedRecommendation.setId(id);
        RecommendationEntity saved = recommendationRepository.save(EntityMapper.toRecommendationEntity(updatedRecommendation));
        return EntityMapper.toRecommendation(saved);
    }

    @Override
    public void deleteRecommendation(Long id) {
        recommendationRepository.deleteById(id);
    }
}
