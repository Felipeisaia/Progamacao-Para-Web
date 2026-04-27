package com.example.provaarduino.controller;


import com.example.provaarduino.service.ArduinoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;

@Controller
public class LedController {
    @Autowired
    private ArduinoService arduinoService;

    @GetMapping("/")
    public String index(Model model) {
        model.addAttribute("lista", arduinoService.listarHistorico());
        model.addAttribute("statusLed", arduinoService.isLigado());
        return "index";
    }

    @PostMapping("/alternar")
    public String alternar() {
        arduinoService.alternarLed();
        return "redirect:/";
    }
}