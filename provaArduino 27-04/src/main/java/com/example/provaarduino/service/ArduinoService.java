package com.example.provaarduino.service;


import com.example.provaarduino.model.ConexaoPorta;
import com.example.provaarduino.model.HistoricoLed;
import com.example.provaarduino.repository.HistoricoLedRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ArduinoService {
    @Autowired
    private HistoricoLedRepository repository;

    private ConexaoPorta conexao;
    private boolean ligado = false;

    public ArduinoService() {
        this.conexao = new ConexaoPorta("COM4", 9600);
    }

    public void alternarLed() {
        if (!this.ligado) {
            conexao.enviaDados('1');
            this.ligado = true;
            repository.save(new HistoricoLed("LIGADO"));
        } else {
            conexao.enviaDados('2');
            this.ligado = false;
            repository.save(new HistoricoLed("DESLIGADO"));
        }
    }

    public boolean isLigado() {
        return ligado;
    }

    public List<HistoricoLed> listarHistorico() {
        return repository.findAll();
    }
}