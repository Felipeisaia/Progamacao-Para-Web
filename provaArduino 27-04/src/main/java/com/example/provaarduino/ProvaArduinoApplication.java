package com.example.provaarduino;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ProvaArduinoApplication {

    public static void main(String[] args) {
        SpringApplication.run(ProvaArduinoApplication.class, args);
        System.out.println("interface rodando em: http://localhost:8080 ");

    }
}