package com.example.agendamentos.controller;


import com.example.agendamentos.dto.PacienteDTO;
import com.example.agendamentos.service.PacienteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/pacientes")
public class PacienteController {

    @Autowired
    private PacienteService service;

    @PostMapping
    public PacienteDTO create(@RequestBody PacienteDTO dto) {
        return service.create(dto);
    }

    @PutMapping("/{id}")
    public PacienteDTO update(@PathVariable Long id, @RequestBody PacienteDTO dto) {
        return service.update(id, dto);
    }

    @GetMapping
    public List<PacienteDTO> findAll() {
        return service.findAll();
    }
}