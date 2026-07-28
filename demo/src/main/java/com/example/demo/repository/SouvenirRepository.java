package com.example.demo.repository;

import com.example.demo.entity.SouvenirEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SouvenirRepository extends JpaRepository<SouvenirEntity, String> {
}
