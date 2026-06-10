package com.felipe.projetoapispring.repository;

import com.felipe.projetoapispring.model.Pessoa;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PessoaRepository extends JpaRepository<Pessoa, Long> {


	List<Pessoa> findByIdioma(String idioma);
}
