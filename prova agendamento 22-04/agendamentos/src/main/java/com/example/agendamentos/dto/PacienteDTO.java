package com.example.agendamentos.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PacienteDTO {
    private Long id;
    private String name;
    private String email;
    private String cpf;
}
