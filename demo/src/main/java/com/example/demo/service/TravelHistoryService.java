package com.example.demo.service;

import com.example.demo.model.TravelHistory;
import java.util.List;

public interface TravelHistoryService {
    TravelHistory createTravelHistory(TravelHistory history);
    TravelHistory getTravelHistoryById(String id);
    List<TravelHistory> getTravelHistoriesByUser(String userId);
    List<TravelHistory> getAllTravelHistories();
    TravelHistory updateTravelHistory(String id, TravelHistory history);
    String deleteTravelHistory(String id);
    List<TravelHistory> getRecentTravelHistories(String userId, int limit);
}
