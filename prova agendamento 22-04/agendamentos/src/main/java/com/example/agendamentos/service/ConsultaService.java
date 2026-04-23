package com.example.agendamentos.service;


import com.example.agendamentos.dto.ConsultaResponseDTO;
import com.example.agendamentos.dto.ConsultaStatusDTO;
import com.example.agendamentos.dto.CreateConsultaDTO;
import com.example.agendamentos.dto.MedicoDTO;
import com.example.agendamentos.dto.PacienteDTO;
import com.example.agendamentos.model.Consulta;
import com.example.agendamentos.model.Medico;
import com.example.agendamentos.model.Paciente;
import com.example.agendamentos.repository.ConsultaRepository;
import com.example.agendamentos.repository.MedicoRepository;
import com.example.agendamentos.repository.PacienteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ConsultaService {

    @Autowired
    private ConsultaRepository consultaRepository;

    @Autowired
    private PacienteRepository pacienteRepository;

    @Autowired
    private MedicoRepository medicoRepository;

    private PacienteDTO toPatientDTO(com.example.agendamentos.model.Paciente p) {
        return new PacienteDTO(p.getId(), p.getName(), p.getEmail(), p.getCpf());
    }

    private MedicoDTO toDoctorDTO(com.example.agendamentos.model.Medico m) {
        return new MedicoDTO(m.getId(), m.getName(), m.getSpecialty(), m.getCrm());
    }

    public List<ConsultaResponseDTO> listar() {
        return consultaRepository.findAll()
                .stream()
                .map(c -> new ConsultaResponseDTO(
                        c.getId(),
                        toPatientDTO(c.getPatient()),
                        toDoctorDTO(c.getDoctor()),
                        c.getAppointmentDate(),
                        c.getStatus(),
                        c.getPrice(),
                        c.getNotes()
                ))
                .toList();
    }

    public ConsultaStatusDTO getStatus(Long id) {
        Consulta c = consultaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Consulta não encontrada"));
        return new ConsultaStatusDTO(c.getId(), c.getStatus());
    }

    public ConsultaResponseDTO update(Long id, CreateConsultaDTO dto) {
        Consulta existing = consultaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Consulta não encontrada"));

        Paciente patient = pacienteRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new RuntimeException("Paciente não encontrado"));

        Medico doctor = medicoRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Médico não encontrado"));

        if (dto.getAppointmentDate().isBefore(LocalDateTime.now()))
            throw new RuntimeException("Data no passado.");

        if (dto.getPrice() <= 0)
            throw new RuntimeException("Valor inválido");

        existing.setPatient(patient);
        existing.setDoctor(doctor);
        existing.setAppointmentDate(dto.getAppointmentDate());
        existing.setStatus(dto.getStatus());
        existing.setPrice(dto.getPrice());
        existing.setNotes(dto.getNotes());

        Consulta saved = consultaRepository.save(existing);

        return new ConsultaResponseDTO(
                saved.getId(),
                toPatientDTO(patient),
                toDoctorDTO(doctor),
                saved.getAppointmentDate(),
                saved.getStatus(),
                saved.getPrice(),
                saved.getNotes()
        );
    }

    public ConsultaResponseDTO create(CreateConsultaDTO dto) {

        Paciente patient = pacienteRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new RuntimeException("Paciente não encontrado"));

        Medico doctor = medicoRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Médico não encontrado"));

        if (dto.getAppointmentDate().isBefore(LocalDateTime.now()))
            throw new RuntimeException("Data no passado");

        if (consultaRepository.existsByDoctorAndAppointmentDate(doctor, dto.getAppointmentDate()))
            throw new RuntimeException("Médico ocupado");

        if (consultaRepository.existsByPatientAndAppointmentDate(patient, dto.getAppointmentDate()))
            throw new RuntimeException("Paciente ocupado");

        if (dto.getPrice() <= 0)
            throw new RuntimeException("Valor inválido");

        Consulta c = new Consulta();
        c.setPatient(patient);
        c.setDoctor(doctor);
        c.setAppointmentDate(dto.getAppointmentDate());
        c.setStatus(dto.getStatus());
        c.setPrice(dto.getPrice());
        c.setNotes(dto.getNotes());

        Consulta saved = consultaRepository.save(c);

        return new ConsultaResponseDTO(
                saved.getId(),
                toPatientDTO(patient),
                toDoctorDTO(doctor),
                saved.getAppointmentDate(),
                saved.getStatus(),
                saved.getPrice(),
                saved.getNotes()
        );
    }
}