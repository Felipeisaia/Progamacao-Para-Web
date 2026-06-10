/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.mycompany.projeto;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
/**
 *
 * @author Gabriel Reis
 */
public class ConexaoMySQL {
// --- CONFIGURAÇÃO DO BANCO DE DADOS ---
    private static final String DB_URL = "jdbc:mysql://localhost:3306/escola";
    
    private static final String USER = "root"; 
    private static final String PASS = ""; 
    // ----------------------------------------

    public static void main(String[] args) {
        
        
        String sqlQuery = "SELECT nome, curso FROM alunos";

        System.out.println("Iniciando aplicação...");
        System.out.println("Tentando conectar ao banco de dados: " + DB_URL);


        try (Connection conn = DriverManager.getConnection(DB_URL, USER, PASS);
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sqlQuery)) {

            System.out.println("\nconexao feita com sucesso");
            System.out.println("Executando consulta: " + sqlQuery);
            System.out.println("\n-Resultado:");

      
            while (rs.next()) {
                
                String nomeDoAluno = rs.getString("nome");
                String cursoDoAluno = rs.getString("curso");
                
                System.out.println("Nome: " + nomeDoAluno + ", Curso: " + cursoDoAluno);
            }
            
            System.out.println("Fim");

        } catch (SQLException e) {
            System.err.println("\nErro!");
            System.err.println("Mensagem de Erro: " + e.getMessage());
            e.printStackTrace();
            System.err.println("\n verificar o banco");
        }
    }
}