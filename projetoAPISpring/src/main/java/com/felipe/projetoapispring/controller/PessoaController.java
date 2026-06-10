package com.felipe.projetoapispring.controller;

import com.felipe.projetoapispring.model.Pessoa;
import com.felipe.projetoapispring.repository.PessoaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/pessoas")
public class PessoaController {

    private final PessoaRepository pessoaRepository;

    public PessoaController(PessoaRepository pessoaRepository) {
        this.pessoaRepository = pessoaRepository;
    }
 
    // GET /pessoas .... listar 
    @GetMapping
    public List<Pessoa> findAll() {
        return pessoaRepository.findAll();
    }

    // GET /pessoas/{id} .... buscar pelo id
    @GetMapping("/{id}")
    public ResponseEntity<Pessoa> findById(@PathVariable Long id) {
        return pessoaRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST /pessoas .... cadastrar nova pessoa
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Pessoa save(@RequestBody Pessoa pessoa) {
        return pessoaRepository.save(pessoa);
    }

    // PUT /pessoas/{id} .... atualizar pessoa
    @PutMapping("/{id}")
    public ResponseEntity<Pessoa> update(@PathVariable Long id,
                                         @RequestBody Pessoa pessoaAtualizada) {

        return pessoaRepository.findById(id)
                .map(pessoa -> {
                    pessoa.setNome(pessoaAtualizada.getNome());
                    pessoa.setSexo(pessoaAtualizada.getSexo());
                    pessoa.setIdioma(pessoaAtualizada.getIdioma());
                    Pessoa pessoaSalva = pessoaRepository.save(pessoa);
                    return ResponseEntity.ok(pessoaSalva);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE /pessoas/{id} .... excluir pessoa
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!pessoaRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        pessoaRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // GET /pessoas/idioma/{idioma}....  filtrar por idioma
    @GetMapping("/idioma/{idioma}")
    public List<Pessoa> findByIdioma(@PathVariable String idioma) {
        return pessoaRepository.findByIdioma(idioma);
    }
}
