package com.example.demo.util;

import com.example.demo.entity.*;
import com.example.demo.model.*;

import java.util.*;

public final class EntityMapper {

    private EntityMapper() {}

    public static User toUser(UserEntity e) {
        User user = new User();
        user.setUid(e.getUid());
        user.setEmail(e.getEmail());
        user.setName(e.getName());
        user.setAge(e.getAge());
        user.setRole(e.getRole());
        user.setCreatedAt(e.getCreatedAt());
        user.setQuizCompleted(e.isQuizCompleted());
        return user;
    }

    public static UserEntity toUserEntity(User user, String passwordHash) {
        UserEntity e = new UserEntity();
        e.setUid(user.getUid());
        e.setEmail(user.getEmail());
        e.setPasswordHash(passwordHash);
        e.setName(user.getName());
        e.setAge(user.getAge());
        e.setRole(user.getRole() != null ? user.getRole() : "user");
        e.setCreatedAt(user.getCreatedAt() > 0 ? user.getCreatedAt() : System.currentTimeMillis());
        e.setQuizCompleted(user.isQuizCompleted());
        return e;
    }

    public static Destination toDestination(DestinationEntity e) {
        Destination d = new Destination();
        d.setId(e.getId());
        d.setName(e.getName());
        d.setRegion(e.getRegion());
        d.setDescription(e.getDescription());
        d.setTags(new ArrayList<>(e.getTags()));
        d.setActivities(new ArrayList<>(e.getActivities()));
        d.setPricePerDay(e.getPricePerDay());
        d.setRating(e.getRating());
        d.setImage(e.getImage());
        return d;
    }

    public static DestinationEntity toDestinationEntity(Destination d) {
        DestinationEntity e = new DestinationEntity();
        e.setId(d.getId());
        e.setName(d.getName());
        e.setRegion(d.getRegion());
        e.setDescription(d.getDescription());
        e.setTags(d.getTags());
        e.setActivities(d.getActivities());
        e.setPricePerDay(d.getPricePerDay());
        e.setRating(d.getRating());
        e.setImage(d.getImage());
        return e;
    }

    public static TravelHistory toTravelHistory(TravelHistoryEntity e) {
        TravelHistory h = new TravelHistory();
        h.setId(e.getId());
        h.setUserId(e.getUserId());
        h.setDestination(e.getDestination());
        h.setDestinationIds(new ArrayList<>(e.getDestinationIds()));
        if (e.getStartDate() > 0) h.setStartDate(new Date(e.getStartDate()));
        if (e.getEndDate() > 0) h.setEndDate(new Date(e.getEndDate()));
        h.setDurationDays(e.getDurationDays());
        h.setTripDurationDays(e.getTripDurationDays());
        h.setSubtotal(e.getSubtotal());
        h.setHighlights(new ArrayList<>(e.getHighlights()));
        h.setRating(e.getRating());
        h.setImageUrls(new ArrayList<>(e.getImageUrls()));
        h.setNotes(e.getNotes());
        return h;
    }

    public static TravelHistoryEntity toTravelHistoryEntity(TravelHistory h) {
        TravelHistoryEntity e = new TravelHistoryEntity();
        e.setId(h.getId());
        e.setUserId(h.getUserId());
        e.setDestination(h.getDestination());
        e.setDestinationIds(h.getDestinationIds());
        if (h.getStartDate() != null) e.setStartDate(h.getStartDate().getTime());
        if (h.getEndDate() != null) e.setEndDate(h.getEndDate().getTime());
        e.setDurationDays(h.getDurationDays());
        e.setTripDurationDays(h.getTripDurationDays() > 0 ? h.getTripDurationDays() : h.getDurationDays());
        e.setSubtotal(h.getSubtotal());
        e.setHighlights(h.getHighlights());
        e.setRating(h.getRating());
        e.setImageUrls(h.getImageUrls());
        e.setNotes(h.getNotes());
        return e;
    }

    public static BudgetCalculator toBudgetCalculator(BudgetCalculationEntity e) {
        BudgetCalculator b = new BudgetCalculator();
        b.setCalculatorId(e.getCalculatorId());
        b.setUserId(e.getUserId());
        b.setDestinationIds(new ArrayList<>(e.getDestinationIds()));
        b.setTotalBudget(e.getTotalBudget());
        b.setDailyAllowance(e.getDailyAllowance());
        b.setTripDurationDays(e.getTripDurationDays());
        b.setAccommodationCost(e.getAccommodationCost());
        b.setTransportCost(e.getTransportCost());
        b.setActivityCosts(e.getActivityCosts());
        b.setNotes(e.getNotes());
        b.setRating(e.getRating());
        return b;
    }

    public static BudgetCalculationEntity toBudgetEntity(BudgetCalculator b) {
        BudgetCalculationEntity e = new BudgetCalculationEntity();
        e.setCalculatorId(b.getCalculatorId());
        e.setUserId(b.getUserId());
        e.setDestinationIds(b.getDestinationIds());
        e.setTotalBudget(b.getTotalBudget());
        e.setDailyAllowance(b.getDailyAllowance());
        e.setTripDurationDays(b.getTripDurationDays());
        e.setAccommodationCost(b.getAccommodationCost());
        e.setTransportCost(b.getTransportCost());
        e.setActivityCosts(b.getActivityCosts());
        e.setNotes(b.getNotes());
        e.setRating(b.getRating());
        return e;
    }

    public static Souvenir toSouvenir(SouvenirEntity e) {
        Souvenir s = new Souvenir();
        s.setSouvenirName(e.getSouvenirName());
        s.setDescription(e.getDescription());
        s.setLocation(e.getLocation());
        s.setEstimatedPrice(e.getEstimatedPrice());
        s.setProvince(e.getProvince());
        s.setTags(new ArrayList<>(e.getTags()));
        return s;
    }

    public static SouvenirEntity toSouvenirEntity(Souvenir s) {
        SouvenirEntity e = new SouvenirEntity();
        e.setSouvenirName(s.getSouvenirName());
        e.setDescription(s.getDescription());
        e.setLocation(s.getLocation());
        e.setEstimatedPrice(s.getEstimatedPrice());
        e.setProvince(s.getProvince());
        e.setTags(s.getTags());
        return e;
    }

    public static Recommendation toRecommendation(RecommendationEntity e) {
        Recommendation r = new Recommendation(e.getId(), e.getName(), e.getDescription(),
                e.getImageUrl(), e.getRegion(), e.getFeatured(),
                e.getInterests() != null ? new ArrayList<>(e.getInterests()) : new ArrayList<>());
        return r;
    }

    public static RecommendationEntity toRecommendationEntity(Recommendation r) {
        RecommendationEntity e = new RecommendationEntity();
        e.setId(r.getId());
        e.setName(r.getName());
        e.setDescription(r.getDescription());
        e.setImageUrl(r.getImageUrl());
        e.setRegion(r.getRegion());
        e.setFeatured(r.getFeatured());
        e.setInterests(r.getInterests());
        return e;
    }

    public static UserRecommendationHistory toHistory(UserRecommendationHistoryEntity e) {
        UserRecommendationHistory h = new UserRecommendationHistory();
        h.setId(e.getId());
        h.setUserId(e.getUserId());
        h.setRecommendationId(e.getRecommendationId());
        h.setName(e.getName());
        h.setDescription(e.getDescription());
        h.setRegion(e.getRegion());
        h.setImageUrl(e.getImageUrl());
        h.setMatchedInterests(new ArrayList<>(e.getMatchedInterests()));
        h.setCreatedAt(e.getCreatedAt());
        return h;
    }

    public static UserRecommendationHistoryEntity toHistoryEntity(UserRecommendationHistory h) {
        UserRecommendationHistoryEntity e = new UserRecommendationHistoryEntity();
        e.setId(h.getId());
        e.setUserId(h.getUserId());
        e.setRecommendationId(h.getRecommendationId());
        e.setName(h.getName());
        e.setDescription(h.getDescription());
        e.setRegion(h.getRegion());
        e.setImageUrl(h.getImageUrl());
        e.setMatchedInterests(h.getMatchedInterests());
        e.setCreatedAt(h.getCreatedAt());
        return e;
    }
}
