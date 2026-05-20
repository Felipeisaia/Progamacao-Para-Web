package com.menustream.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PedidoDTO {

    private Long id;

    @NotNull(message = "clienteId é obrigatório")
    private Long clienteId;

    private String nomeCliente;

    @NotEmpty(message = "O pedido deve ter ao menos um item")
    private List<ItemPedidoDTO> itensPedido;

    private BigDecimal valorTotal;

    private String status;

    private LocalDateTime dataPedido;

    private LocalDateTime dataEntrega;
}
