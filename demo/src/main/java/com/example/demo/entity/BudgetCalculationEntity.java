package com.example.demo.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "budget_calculations")
public class BudgetCalculationEntity {

    @Id
    @Column(length = 36)
    private String calculatorId;

    private String userId;

    @ElementCollection
    @CollectionTable(name = "budget_destination_ids", joinColumns = @JoinColumn(name = "calculator_id"))
    @Column(name = "destination_id")
    private List<String> destinationIds = new ArrayList<>();

    private double totalBudget;
    private double dailyAllowance;
    private int tripDurationDays;
    private double accommodationCost;
    private double transportCost;
    private double activityCosts;

    @Column(length = 2000)
    private String notes;

    private int rating;

    public BudgetCalculationEntity() {}

    public String getCalculatorId() { return calculatorId; }
    public void setCalculatorId(String calculatorId) { this.calculatorId = calculatorId; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public List<String> getDestinationIds() { return destinationIds; }
    public void setDestinationIds(List<String> destinationIds) { this.destinationIds = destinationIds != null ? destinationIds : new ArrayList<>(); }

    public double getTotalBudget() { return totalBudget; }
    public void setTotalBudget(double totalBudget) { this.totalBudget = totalBudget; }

    public double getDailyAllowance() { return dailyAllowance; }
    public void setDailyAllowance(double dailyAllowance) { this.dailyAllowance = dailyAllowance; }

    public int getTripDurationDays() { return tripDurationDays; }
    public void setTripDurationDays(int tripDurationDays) { this.tripDurationDays = tripDurationDays; }

    public double getAccommodationCost() { return accommodationCost; }
    public void setAccommodationCost(double accommodationCost) { this.accommodationCost = accommodationCost; }

    public double getTransportCost() { return transportCost; }
    public void setTransportCost(double transportCost) { this.transportCost = transportCost; }

    public double getActivityCosts() { return activityCosts; }
    public void setActivityCosts(double activityCosts) { this.activityCosts = activityCosts; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public int getRating() { return rating; }
    public void setRating(int rating) { this.rating = rating; }
}
