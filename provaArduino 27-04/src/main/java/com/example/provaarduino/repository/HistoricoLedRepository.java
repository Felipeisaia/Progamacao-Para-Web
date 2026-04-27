package com.example.provaarduino.repository;

import com.example.provaarduino.model.HistoricoLed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface HistoricoLedRepository extends JpaRepository<HistoricoLed, Long> {
}