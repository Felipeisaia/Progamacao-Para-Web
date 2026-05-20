package com.example.agendamentos.repository;


import com.example.agendamentos.model.Consulta;
import com.example.agendamentos.model.Medico;
import com.example.agendamentos.model.Paciente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;

public interface ConsultaRepository extends JpaRepository<Consulta, Long> {
    boolean existsByDoctorAndAppointmentDate(Medico doctor, LocalDateTime date);
    boolean existsByPatientAndAppointmentDate(Paciente patient, LocalDateTime date);
}

