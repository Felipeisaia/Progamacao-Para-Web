package com.example.agendamentos.service;

import com.example.agendamentos.dto.PacienteDTO;
import com.example.agendamentos.model.Paciente;
import com.example.agendamentos.repository.PacienteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PacienteService {

    @Autowired
    private PacienteRepository repository;

    public PacienteDTO create(PacienteDTO dto) {
        Paciente p = new Paciente(null, dto.getName(), dto.getEmail(), dto.getCpf());

        if (dto.getCpf() == null){
            throw new RuntimeException("Cpf invalido");
        }

        Paciente saved = repository.save(p);
        return new PacienteDTO(saved.getId(), saved.getName(), saved.getEmail(), saved.getCpf());
    }

    public PacienteDTO update(Long id, PacienteDTO dto) {
        Paciente existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Paciente não encontrado"));
        existing.setName(dto.getName());
        existing.setEmail(dto.getEmail());
        existing.setCpf(dto.getCpf());
        Paciente saved = repository.save(existing);
        return new PacienteDTO(saved.getId(), saved.getName(), saved.getEmail(), saved.getCpf());
    }

    public List<PacienteDTO> findAll() {
        return repository.findAll().stream()
                .map(p -> new PacienteDTO(p.getId(), p.getName(), p.getEmail(), p.getCpf()))
                .toList();
    }
}