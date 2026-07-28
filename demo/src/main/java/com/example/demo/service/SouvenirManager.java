package com.example.demo.service;

import com.example.demo.entity.SouvenirEntity;
import com.example.demo.model.Souvenir;
import com.example.demo.repository.SouvenirRepository;
import com.example.demo.util.EntityMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SouvenirManager {

    private final SouvenirRepository souvenirRepository;

    @Autowired
    public SouvenirManager(SouvenirRepository souvenirRepository) {
        this.souvenirRepository = souvenirRepository;
    }

    public boolean addSouvenir(Souvenir souvenir) {
        if (souvenirRepository.existsById(souvenir.getSouvenirName())) {
            return false;
        }
        souvenirRepository.save(EntityMapper.toSouvenirEntity(souvenir));
        return true;
    }

    public void removeSouvenir(String souvenirName) {
        souvenirRepository.deleteById(souvenirName);
    }

    public List<Souvenir> getAllSouvenirs() {
        return souvenirRepository.findAll().stream()
                .map(EntityMapper::toSouvenir)
                .collect(Collectors.toList());
    }
}
