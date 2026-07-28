package com.example.demo.service;

import com.example.demo.entity.TravelHistoryEntity;
import com.example.demo.model.TravelHistory;
import com.example.demo.repository.TravelHistoryRepository;
import com.example.demo.util.EntityMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class TravelHistoryServiceIMPL implements TravelHistoryService {

    private final TravelHistoryRepository travelHistoryRepository;

    @Autowired
    public TravelHistoryServiceIMPL(TravelHistoryRepository travelHistoryRepository) {
        this.travelHistoryRepository = travelHistoryRepository;
    }

    @Override
    public TravelHistory createTravelHistory(TravelHistory history) {
        if (history.getId() == null || history.getId().isEmpty()) {
            history.setId(UUID.randomUUID().toString());
        }
        TravelHistoryEntity entity = EntityMapper.toTravelHistoryEntity(history);
        travelHistoryRepository.save(entity);
        return history;
    }

    @Override
    public TravelHistory getTravelHistoryById(String id) {
        TravelHistoryEntity entity = travelHistoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Travel history not found with ID: " + id));
        return EntityMapper.toTravelHistory(entity);
    }

    @Override
    public List<TravelHistory> getTravelHistoriesByUser(String userId) {
        return travelHistoryRepository.findByUserIdOrderByStartDateDesc(userId).stream()
                .map(EntityMapper::toTravelHistory)
                .collect(Collectors.toList());
    }

    @Override
    public List<TravelHistory> getAllTravelHistories() {
        return travelHistoryRepository.findAll().stream()
                .map(EntityMapper::toTravelHistory)
                .collect(Collectors.toList());
    }

    @Override
    public TravelHistory updateTravelHistory(String id, TravelHistory history) {
        if (!travelHistoryRepository.existsById(id)) {
            throw new IllegalArgumentException("Travel history not found with ID: " + id);
        }
        history.setId(id);
        TravelHistoryEntity entity = EntityMapper.toTravelHistoryEntity(history);
        travelHistoryRepository.save(entity);
        return history;
    }

    @Override
    public String deleteTravelHistory(String id) {
        if (!travelHistoryRepository.existsById(id)) {
            throw new IllegalArgumentException("Travel history not found with ID: " + id);
        }
        travelHistoryRepository.deleteById(id);
        return "Travel history with ID " + id + " has been deleted.";
    }

    @Override
    public List<TravelHistory> getRecentTravelHistories(String userId, int limit) {
        return travelHistoryRepository.findByUserIdOrderByStartDateDesc(userId).stream()
                .limit(limit)
                .map(EntityMapper::toTravelHistory)
                .collect(Collectors.toList());
    }
}
