package com.example.demo.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "travel_histories")
public class TravelHistoryEntity {

    @Id
    @Column(length = 36)
    private String id;

    private String userId;
    private String destination;

    @ElementCollection
    @CollectionTable(name = "travel_history_destination_ids", joinColumns = @JoinColumn(name = "history_id"))
    @Column(name = "destination_id")
    private List<String> destinationIds = new ArrayList<>();

    private long startDate;
    private long endDate;
    private int durationDays;
    private int tripDurationDays;
    private double subtotal;

    @ElementCollection
    @CollectionTable(name = "travel_history_highlights", joinColumns = @JoinColumn(name = "history_id"))
    @Column(name = "highlight")
    private List<String> highlights = new ArrayList<>();

    private int rating;

    @ElementCollection
    @CollectionTable(name = "travel_history_images", joinColumns = @JoinColumn(name = "history_id"))
    @Column(name = "image_url")
    private List<String> imageUrls = new ArrayList<>();

    @Column(length = 2000)
    private String notes;

    public TravelHistoryEntity() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }

    public List<String> getDestinationIds() { return destinationIds; }
    public void setDestinationIds(List<String> destinationIds) { this.destinationIds = destinationIds != null ? destinationIds : new ArrayList<>(); }

    public long getStartDate() { return startDate; }
    public void setStartDate(long startDate) { this.startDate = startDate; }

    public long getEndDate() { return endDate; }
    public void setEndDate(long endDate) { this.endDate = endDate; }

    public int getDurationDays() { return durationDays; }
    public void setDurationDays(int durationDays) { this.durationDays = durationDays; }

    public int getTripDurationDays() { return tripDurationDays; }
    public void setTripDurationDays(int tripDurationDays) { this.tripDurationDays = tripDurationDays; }

    public double getSubtotal() { return subtotal; }
    public void setSubtotal(double subtotal) { this.subtotal = subtotal; }

    public List<String> getHighlights() { return highlights; }
    public void setHighlights(List<String> highlights) { this.highlights = highlights != null ? highlights : new ArrayList<>(); }

    public int getRating() { return rating; }
    public void setRating(int rating) { this.rating = rating; }

    public List<String> getImageUrls() { return imageUrls; }
    public void setImageUrls(List<String> imageUrls) { this.imageUrls = imageUrls != null ? imageUrls : new ArrayList<>(); }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
