package com.menustream.service;

import com.menustream.dto.ClienteDTO;
import com.menustream.exception.RecursoNaoEncontradoException;
import com.menustream.model.Cliente;
import com.menustream.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ClienteService {

    private final ClienteRepository clienteRepository;

    public List<ClienteDTO> listarTodos() {
        return clienteRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<ClienteDTO> listarAtivos() {
        return clienteRepository.findByAtivo(true)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public ClienteDTO buscarPorId(Long id) {
        return toDTO(encontrarOuLancarExcecao(id));
    }

    @Transactional
    public ClienteDTO criar(ClienteDTO dto) {
        if (clienteRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("Já existe um cliente cadastrado com o e-mail: " + dto.getEmail());
        }
        Cliente cliente = toEntity(dto);
        return toDTO(clienteRepository.save(cliente));
    }

    @Transactional
    public ClienteDTO atualizar(Long id, ClienteDTO dto) {
        Cliente cliente = encontrarOuLancarExcecao(id);

        if (!cliente.getEmail().equals(dto.getEmail()) && clienteRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("E-mail já está em uso por outro cliente.");
        }

        cliente.setNome(dto.getNome());
        cliente.setEmail(dto.getEmail());
        cliente.setEnderecoEntrega(dto.getEnderecoEntrega());
        cliente.setPreferenciaPagamento(dto.getPreferenciaPagamento());

        return toDTO(clienteRepository.save(cliente));
    }

    @Transactional
    public void desativar(Long id) {
        Cliente cliente = encontrarOuLancarExcecao(id);
        cliente.setAtivo(false);
        clienteRepository.save(cliente);
    }

    @Transactional
    public ClienteDTO reativar(Long id) {
        Cliente cliente = encontrarOuLancarExcecao(id);
        cliente.setAtivo(true);
        return toDTO(clienteRepository.save(cliente));
    }

    public Cliente encontrarOuLancarExcecao(Long id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente", id));
    }

    private ClienteDTO toDTO(Cliente c) {
        return ClienteDTO.builder()
                .id(c.getId())
                .nome(c.getNome())
                .email(c.getEmail())
                .enderecoEntrega(c.getEnderecoEntrega())
                .preferenciaPagamento(c.getPreferenciaPagamento())
                .ativo(c.getAtivo())
                .build();
    }

    private Cliente toEntity(ClienteDTO dto) {
        return Cliente.builder()
                .nome(dto.getNome())
                .email(dto.getEmail())
                .enderecoEntrega(dto.getEnderecoEntrega())
                .preferenciaPagamento(dto.getPreferenciaPagamento())
                .ativo(true)
                .build();
    }
}
