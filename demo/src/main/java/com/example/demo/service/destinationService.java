package com.example.demo.service;

import com.example.demo.entity.DestinationEntity;
import com.example.demo.model.Destination;
import com.example.demo.repository.DestinationRepository;
import com.example.demo.util.EntityMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class destinationService {

    private final DestinationRepository destinationRepository;

    @Autowired
    public destinationService(DestinationRepository destinationRepository) {
        this.destinationRepository = destinationRepository;
    }

    public List<Destination> getAllDestinations() {
        return destinationRepository.findAll().stream()
                .map(EntityMapper::toDestination)
                .collect(Collectors.toList());
    }

    public Destination addDestination(Destination destination) {
        if (destination.getId() == null || destination.getId().isEmpty()) {
            destination.setId(UUID.randomUUID().toString());
        }
        DestinationEntity entity = EntityMapper.toDestinationEntity(destination);
        destinationRepository.save(entity);
        return destination;
    }

    public void deleteDestination(String id) {
        destinationRepository.deleteById(id);
    }
}
