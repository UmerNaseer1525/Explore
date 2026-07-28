package com.example.demo.service;

import com.example.demo.entity.UserEntity;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class UserStatsServiceIMPL implements UserStatsService {

    private final UserRepository userRepository;

    @Autowired
    public UserStatsServiceIMPL(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public List<Map<String, Object>> getMonthlySignups(int months) {
        List<UserEntity> allUsers = userRepository.findAll();
        Map<String, Integer> monthlyCounts = new LinkedHashMap<>();

        LocalDateTime now = LocalDateTime.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM");

        for (int i = months - 1; i >= 0; i--) {
            monthlyCounts.put(now.minusMonths(i).format(formatter), 0);
        }

        for (UserEntity user : allUsers) {
            LocalDateTime createDateTime = Instant.ofEpochMilli(user.getCreatedAt())
                    .atZone(ZoneId.systemDefault())
                    .toLocalDateTime();

            if (createDateTime.isAfter(now.minusMonths(months))) {
                String month = createDateTime.format(formatter);
                if (monthlyCounts.containsKey(month)) {
                    monthlyCounts.put(month, monthlyCounts.get(month) + 1);
                }
            }
        }

        return monthlyCounts.entrySet().stream()
                .map(entry -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("month", entry.getKey());
                    item.put("signups", entry.getValue());
                    return item;
                })
                .collect(Collectors.toList());
    }

    @Override
    public long getTotalUserCount() {
        return userRepository.count();
    }
}
