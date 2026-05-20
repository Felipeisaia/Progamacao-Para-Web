package com.menustream.service;

import com.menustream.dto.ProdutoDTO;
import com.menustream.exception.RecursoNaoEncontradoException;
import com.menustream.model.Produto;
import com.menustream.repository.ProdutoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProdutoService {

    private final ProdutoRepository produtoRepository;

    public List<ProdutoDTO> listarTodos() {
        return produtoRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<ProdutoDTO> listarDisponiveis() {
        return produtoRepository.findByDisponibilidade(true)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<ProdutoDTO> listarPorCategoria(String categoria) {
        return produtoRepository.findByCategoria(categoria)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<ProdutoDTO> buscarPorNome(String nome) {
        return produtoRepository.findByNomeContainingIgnoreCase(nome)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public ProdutoDTO buscarPorId(Long id) {
        Produto produto = encontrarOuLancarExcecao(id);
        return toDTO(produto);
    }

    @Transactional
    public ProdutoDTO criar(ProdutoDTO dto) {
        Produto produto = toEntity(dto);
        if (produto.getDisponibilidade() == null) {
            produto.setDisponibilidade(true);
        }
        Produto salvo = produtoRepository.save(produto);
        return toDTO(salvo);
    }

    @Transactional
    public ProdutoDTO atualizar(Long id, ProdutoDTO dto) {
        Produto produto = encontrarOuLancarExcecao(id);
        produto.setNome(dto.getNome());
        produto.setDescricao(dto.getDescricao());
        produto.setPreco(dto.getPreco());
        produto.setCategoria(dto.getCategoria());
        if (dto.getDisponibilidade() != null) {
            produto.setDisponibilidade(dto.getDisponibilidade());
        }
        if (dto.getImagem() != null) {
            produto.setImagem(dto.getImagem());
        }
        return toDTO(produtoRepository.save(produto));
    }

    @Transactional
    public ProdutoDTO desativar(Long id) {
        Produto produto = encontrarOuLancarExcecao(id);
        produto.setDisponibilidade(false);
        return toDTO(produtoRepository.save(produto));
    }

    @Transactional
    public void deletar(Long id) {
        encontrarOuLancarExcecao(id);
        produtoRepository.deleteById(id);
    }

    public Produto encontrarOuLancarExcecao(Long id) {
        return produtoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto", id));
    }

    private ProdutoDTO toDTO(Produto p) {
        return ProdutoDTO.builder()
                .id(p.getId())
                .nome(p.getNome())
                .descricao(p.getDescricao())
                .preco(p.getPreco())
                .categoria(p.getCategoria())
                .disponibilidade(p.getDisponibilidade())
                .imagem(p.getImagem())
                .build();
    }

    private Produto toEntity(ProdutoDTO dto) {
        return Produto.builder()
                .nome(dto.getNome())
                .descricao(dto.getDescricao())
                .preco(dto.getPreco())
                .categoria(dto.getCategoria())
                .disponibilidade(dto.getDisponibilidade() != null ? dto.getDisponibilidade() : true)
                .imagem(dto.getImagem())
                .build();
    }
}
