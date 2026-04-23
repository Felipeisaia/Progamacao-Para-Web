package com.example.agendamentos.controller;


import com.example.agendamentos.dto.ConsultaResponseDTO;
import com.example.agendamentos.dto.ConsultaStatusDTO;
import com.example.agendamentos.dto.CreateConsultaDTO;
import com.example.agendamentos.service.ConsultaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/consultas")
public class ConsultaController {

    @Autowired
    private ConsultaService service;

    @PostMapping
    public ConsultaResponseDTO create(@RequestBody CreateConsultaDTO dto) {
        return service.create(dto);
    }

    @PutMapping("/{id}")
    public ConsultaResponseDTO update(@PathVariable Long id, @RequestBody CreateConsultaDTO dto) {
        return service.update(id, dto);
    }

    @GetMapping("/{id}/status")
    public ConsultaStatusDTO getStatus(@PathVariable Long id) {
        return service.getStatus(id);
    }

    @GetMapping
    public List<ConsultaResponseDTO> listar() {
        return service.listar();
    }
}