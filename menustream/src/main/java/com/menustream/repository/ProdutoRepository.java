package com.menustream.repository;

import com.menustream.model.Produto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    List<Produto> findByCategoria(String categoria);

    List<Produto> findByDisponibilidade(Boolean disponibilidade);

    List<Produto> findByCategoriaAndDisponibilidade(String categoria, Boolean disponibilidade);

    List<Produto> findByNomeContainingIgnoreCase(String nome);
}
