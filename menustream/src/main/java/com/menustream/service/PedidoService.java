package com.menustream.service;

import com.menustream.dto.ItemPedidoDTO;
import com.menustream.dto.PedidoDTO;
import com.menustream.exception.RecursoNaoEncontradoException;
import com.menustream.model.*;
import com.menustream.repository.PedidoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ClienteService clienteService;
    private final ProdutoService produtoService;

    public List<PedidoDTO> listarTodos() {
        return pedidoRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<PedidoDTO> listarPorCliente(Long clienteId) {
        return pedidoRepository.findByClienteId(clienteId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<PedidoDTO> listarPorStatus(String status) {
        return pedidoRepository.findByStatus(status)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public PedidoDTO buscarPorId(Long id) {
        return toDTO(encontrarOuLancarExcecao(id));
    }

    @Transactional
    public PedidoDTO criar(PedidoDTO dto) {
        Cliente cliente = clienteService.encontrarOuLancarExcecao(dto.getClienteId());

        if (!cliente.getAtivo()) {
            throw new IllegalArgumentException("Não é possível criar pedido para um cliente inativo.");
        }

        Pedido pedido = Pedido.builder()
                .cliente(cliente)
                .status(dto.getStatus() != null ? dto.getStatus() : "pendente")
                .dataPedido(dto.getDataPedido() != null ? dto.getDataPedido() : LocalDateTime.now())
                .dataEntrega(dto.getDataEntrega())
                .itensPedido(new ArrayList<>())
                .build();

        List<ItemPedido> itens = montarItens(dto.getItensPedido(), pedido);
        pedido.getItensPedido().addAll(itens);
        pedido.setValorTotal(calcularValorTotal(itens));

        return toDTO(pedidoRepository.save(pedido));
    }

    @Transactional
    public PedidoDTO atualizar(Long id, PedidoDTO dto) {
        Pedido pedido = encontrarOuLancarExcecao(id);

        if (dto.getClienteId() != null) {
            Cliente cliente = clienteService.encontrarOuLancarExcecao(dto.getClienteId());
            pedido.setCliente(cliente);
        }

        if (dto.getStatus() != null) {
            pedido.setStatus(dto.getStatus());
        }

        if (dto.getDataPedido() != null) {
            pedido.setDataPedido(dto.getDataPedido());
        }

        pedido.setDataEntrega(dto.getDataEntrega());

        if (dto.getItensPedido() != null && !dto.getItensPedido().isEmpty()) {
            pedido.getItensPedido().clear();
            List<ItemPedido> novosItens = montarItens(dto.getItensPedido(), pedido);
            pedido.getItensPedido().addAll(novosItens);
            pedido.setValorTotal(calcularValorTotal(novosItens));
        }

        return toDTO(pedidoRepository.save(pedido));
    }

    @Transactional
    public void deletar(Long id) {
        encontrarOuLancarExcecao(id);
        pedidoRepository.deleteById(id);
    }

    private BigDecimal calcularValorTotal(List<ItemPedido> itens) {
        BigDecimal subtotal = itens.stream()
                .map(ItemPedido::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return subtotal.multiply(new BigDecimal("1.10"))
                .setScale(2, RoundingMode.HALF_UP);
    }

    private List<ItemPedido> montarItens(List<ItemPedidoDTO> dtos, Pedido pedido) {
        return dtos.stream().map(itemDto -> {
            Produto produto = produtoService.encontrarOuLancarExcecao(itemDto.getProdutoId());

            if (!produto.getDisponibilidade()) {
                throw new IllegalArgumentException(
                        "Produto '" + produto.getNome() + "' não está disponível.");
            }

            return ItemPedido.builder()
                    .pedido(pedido)
                    .produto(produto)
                    .quantidade(itemDto.getQuantidade())
                    .precoUnitario(produto.getPreco()) // snapshot do preço atual
                    .build();
        }).collect(Collectors.toList());
    }

    private Pedido encontrarOuLancarExcecao(Long id) {
        return pedidoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido", id));
    }

    private PedidoDTO toDTO(Pedido pedido) {
        List<ItemPedidoDTO> itensDTO = pedido.getItensPedido().stream()
                .map(this::itemToDTO)
                .collect(Collectors.toList());

        return PedidoDTO.builder()
                .id(pedido.getId())
                .clienteId(pedido.getCliente().getId())
                .nomeCliente(pedido.getCliente().getNome())
                .itensPedido(itensDTO)
                .valorTotal(pedido.getValorTotal())
                .status(pedido.getStatus())
                .dataPedido(pedido.getDataPedido())
                .dataEntrega(pedido.getDataEntrega())
                .build();
    }

    private ItemPedidoDTO itemToDTO(ItemPedido item) {
        return ItemPedidoDTO.builder()
                .id(item.getId())
                .produtoId(item.getProduto().getId())
                .nomeProduto(item.getProduto().getNome())
                .quantidade(item.getQuantidade())
                .precoUnitario(item.getPrecoUnitario())
                .subtotal(item.getSubtotal())
                .build();
    }
}
