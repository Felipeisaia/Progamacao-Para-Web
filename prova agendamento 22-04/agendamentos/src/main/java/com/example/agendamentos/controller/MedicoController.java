package com.example.agendamentos.controller;


import com.example.agendamentos.model.Medico;
import com.example.agendamentos.repository.MedicoRepository;
import org.springframework.web.bind.annotation.*;


import java.util.List;

@RestController
@RequestMapping("/medicos")
public class MedicoController {

    private final MedicoRepository medicoRepository;

    public MedicoController(MedicoRepository medicoRepository) {
        this.medicoRepository = medicoRepository;
    }

    @PostMapping
    public Medico criar(@RequestBody Medico medico) {
        return medicoRepository.save(medico);
    }

    @GetMapping
    public List<Medico> listar() {
        return medicoRepository.findAll();
    }

    @GetMapping("/{id}")
    public Medico buscar(@PathVariable Long id) {
        return medicoRepository.findById(id).orElse(null);
    }

    @PutMapping("/{id}")
    public Medico atualizar(@PathVariable Long id, @RequestBody Medico medico) {
        Medico existing = medicoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Médico não encontrado"));
        existing.setName(medico.getName());
        existing.setSpecialty(medico.getSpecialty());
        existing.setCrm(medico.getCrm());
        return medicoRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    public void deletar(@PathVariable Long id) {
        medicoRepository.deleteById(id);
    }
}