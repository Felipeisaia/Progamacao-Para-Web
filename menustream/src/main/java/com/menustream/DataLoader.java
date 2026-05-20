package com.menustream;

import com.menustream.model.*;
import com.menustream.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;


@Component
@RequiredArgsConstructor
@Slf4j
public class DataLoader implements CommandLineRunner {

    private final ProdutoRepository produtoRepository;
    private final ClienteRepository clienteRepository;
    private final PedidoRepository pedidoRepository;

    @Override
    @Transactional
    public void run(String... args) {
        log.info("=== Iniciando carga de dados do MenuStream ===");

        List<Produto> produtos = carregarProdutos();
        List<Cliente> clientes = carregarClientes();
        carregarPedidos(produtos, clientes);

        log.info("=== Carga de dados concluída ===");
    }


    private List<Produto> carregarProdutos() {
        List<Produto> lista = List.of(
            Produto.builder().nome("Clássico Bacon")
                .descricao("Pão brioche, hambúrguer 180g, queijo cheddar, bacon crocante e maionese especial.")
                .preco(new BigDecimal("29.90")).categoria("Hambúrguer").disponibilidade(true)
                .imagem("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNMEyVsK2Sb0hq8ZJDPBRQkKzwZ2lICuPAqw&s").build(),
            Produto.builder().nome("Duplo Queijo")
                .descricao("Hambúrguer com queijo cheddar duplo, picles e molho especial.")
                .preco(new BigDecimal("32.90")).categoria("Hambúrguer").disponibilidade(true).build(),
            Produto.builder().nome("Frango Especial")
                .descricao("Peito de frango grelhado, alface, tomate e molho ranch.")
                .preco(new BigDecimal("27.50")).categoria("Hambúrguer").disponibilidade(true).build(),
            Produto.builder().nome("Vegetariano")
                .descricao("Hambúrguer artesanal de grão-de-bico, quinoa, alface, tomate e molho da casa.")
                .preco(new BigDecimal("26.90")).categoria("Hambúrguer").disponibilidade(true).build(),
            Produto.builder().nome("Picante")
                .descricao("Hambúrguer com queijo pepper jack, jalapeños e maionese apimentada.")
                .preco(new BigDecimal("30.00")).categoria("Hambúrguer").disponibilidade(true).build(),
            Produto.builder().nome("BBQ Bacon")
                .descricao("Hambúrguer com bacon crocante, anéis de cebola e molho barbecue.")
                .preco(new BigDecimal("34.90")).categoria("Hambúrguer").disponibilidade(true).build(),
            Produto.builder().nome("Burger de Peixe")
                .descricao("Filé de peixe crocante com molho tártaro e alface.")
                .preco(new BigDecimal("28.90")).categoria("Hambúrguer").disponibilidade(true).build(),
            Produto.builder().nome("Refrigerante Cola")
                .descricao("Refrigerante sabor cola gelado.")
                .preco(new BigDecimal("7.00")).categoria("Bebida").disponibilidade(true).build(),
            Produto.builder().nome("Limonada")
                .descricao("Limonada natural preparada com limões frescos.")
                .preco(new BigDecimal("8.50")).categoria("Bebida").disponibilidade(true).build(),
            Produto.builder().nome("Cerveja Artesanal")
                .descricao("Cerveja artesanal local com sabor encorpado e suave.")
                .preco(new BigDecimal("13.90")).categoria("Bebida").disponibilidade(true).build(),
            Produto.builder().nome("Burger Misterioso")
                .descricao("Você se arrisca? Toda semana, nosso chef cria um novo hambúrguer com ingredientes secretos.")
                .preco(new BigDecimal("36.90")).categoria("Hambúrguer").disponibilidade(false).build() // já desativado
        );

        List<Produto> salvos = produtoRepository.saveAll(lista);
        log.info("Produtos carregados: {}", salvos.size());
        return salvos;
    }

    private List<Cliente> carregarClientes() {
        List<Cliente> lista = List.of(
            Cliente.builder().nome("Alice Johnson").email("alice.johnson@example.com")
                .enderecoEntrega("Rua Maple, 1234, Springfield, IL").preferenciaPagamento("Cartão de Débito").ativo(true).build(),
            Cliente.builder().nome("Bob Smith").email("bob.smith@example.com")
                .enderecoEntrega("Rua Oak, 5678, Springfield, IL").preferenciaPagamento("Cartão de Débito").ativo(true).build(),
            Cliente.builder().nome("Carol White").email("carol.white@example.com")
                .enderecoEntrega("Rua Pine, 91011, Springfield, IL").preferenciaPagamento("Dinheiro").ativo(true).build(),
            Cliente.builder().nome("David Brown").email("david.brown@example.com")
                .enderecoEntrega("Rua Elm, 1213, Springfield, IL").preferenciaPagamento("PayPal").ativo(true).build(),
            Cliente.builder().nome("Eva Green").email("eva.green@example.com")
                .enderecoEntrega("Rua Cedar, 1415, Springfield, IL").preferenciaPagamento("Apple Pay").ativo(true).build(),
            Cliente.builder().nome("Maxwell Mystery").email("max.mystery@example.com")
                .enderecoEntrega("Rua Baker, 221B, Springfield, IL").preferenciaPagamento("Criptomoeda").ativo(false).build() // já removido
        );

        List<Cliente> salvos = clienteRepository.saveAll(lista);
        log.info("Clientes carregados: {}", salvos.size());
        return salvos;
    }

    private void carregarPedidos(List<Produto> produtos, List<Cliente> clientes) {
        Pedido p1 = buildPedido(clientes.get(0), "concluido",
                LocalDateTime.of(2024, 4, 1, 12, 30),
                LocalDateTime.of(2024, 4, 1, 15, 0),
                List.of(new int[]{0, 4}, new int[]{2, 1}), produtos);
        pedidoRepository.save(p1);

        Pedido p2 = buildPedido(clientes.get(1), "em andamento",
                LocalDateTime.of(2024, 4, 2, 13, 0), null,
                List.of(new int[]{1, 1}, new int[]{3, 3}), produtos);
        pedidoRepository.save(p2);

        Pedido p3 = buildPedido(clientes.get(2), "concluido",
                LocalDateTime.of(2024, 4, 3, 16, 45),
                LocalDateTime.of(2024, 4, 3, 19, 30),
                List.of(new int[]{4, 1}, new int[]{5, 2}), produtos);
        pedidoRepository.save(p3);

        Pedido p4 = buildPedido(clientes.get(3), "pendente",
                LocalDateTime.of(2024, 4, 4, 17, 0), null,
                List.of(new int[]{6, 2}, new int[]{7, 1}), produtos);
        pedidoRepository.save(p4);

        Pedido p5 = buildPedido(clientes.get(4), "concluido",
                LocalDateTime.of(2024, 4, 5, 20, 30),
                LocalDateTime.of(2024, 4, 5, 23, 0),
                List.of(new int[]{0, 3}, new int[]{8, 2}), produtos);
        pedidoRepository.save(p5);

        Pedido p6 = buildPedido(clientes.get(2), "concluido",
                LocalDateTime.of(2024, 6, 15, 18, 0),
                LocalDateTime.of(2024, 6, 15, 20, 0),
                List.of(new int[]{0, 50}, new int[]{9, 100}), produtos);
        pedidoRepository.save(p6);

        log.info("Pedidos carregados: 6");
    }

    private Pedido buildPedido(Cliente cliente, String status,
                               LocalDateTime dataPedido, LocalDateTime dataEntrega,
                               List<int[]> produtosQuantidades, List<Produto> produtos) {

        Pedido pedido = Pedido.builder()
                .cliente(cliente)
                .status(status)
                .dataPedido(dataPedido)
                .dataEntrega(dataEntrega)
                .itensPedido(new ArrayList<>())
                .build();

        for (int[] pq : produtosQuantidades) {
            Produto produto = produtos.get(pq[0]);
            ItemPedido item = ItemPedido.builder()
                    .pedido(pedido)
                    .produto(produto)
                    .quantidade(pq[1])
                    .precoUnitario(produto.getPreco())
                    .build();
            pedido.getItensPedido().add(item);
        }

        BigDecimal subtotal = pedido.getItensPedido().stream()
                .map(ItemPedido::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        pedido.setValorTotal(subtotal.multiply(new BigDecimal("1.10")).setScale(2, RoundingMode.HALF_UP));

        return pedido;
    }
}
