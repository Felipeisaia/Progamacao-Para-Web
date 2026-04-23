package com.example.agendamentos.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ConsultaStatusDTO {
    private Long id;
    private String status;
}