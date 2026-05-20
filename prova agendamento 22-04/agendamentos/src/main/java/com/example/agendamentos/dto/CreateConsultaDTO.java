package com.example.agendamentos.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CreateConsultaDTO {
    private Long patientId;
    private Long doctorId;
    private LocalDateTime appointmentDate;
    private String status;
    private Float price;
    private String notes;
}
