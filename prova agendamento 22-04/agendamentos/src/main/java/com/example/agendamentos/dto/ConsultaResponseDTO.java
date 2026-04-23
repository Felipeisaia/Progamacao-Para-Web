package com.example.agendamentos.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class ConsultaResponseDTO {
    private Long id;
    private PacienteDTO patient;
    private MedicoDTO doctor;
    private LocalDateTime appointmentDate;
    private String status;
    private Float price;
    private String notes;
}