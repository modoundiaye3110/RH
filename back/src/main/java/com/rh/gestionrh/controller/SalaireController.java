package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.SalaireDTO;
import com.rh.gestionrh.model.Salaire;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.UserRepository;
import com.rh.gestionrh.service.SalaireService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/salaires")
@RequiredArgsConstructor
public class SalaireController {
    private final SalaireService salaireService;
    private final UserRepository userRepository;

    @GetMapping("/{employeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<SalaireDTO>> getHistorique(@PathVariable Long employeId) {
        List<Salaire> salaires = salaireService.getHistorique(employeId);
        return ResponseEntity.ok(salaires.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @PostMapping
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<SalaireDTO> create(@RequestBody SalaireDTO dto) {
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        Salaire salaire = new Salaire();
        salaire.setEmploye(employe);
        salaire.setMontant(dto.getMontant());
        salaire.setDateDebut(dto.getDateDebut());
        Salaire saved = salaireService.create(salaire);
        return ResponseEntity.ok(toDTO(saved));
    }

    private SalaireDTO toDTO(Salaire s) {
        SalaireDTO dto = new SalaireDTO();
        dto.setId(s.getId());
        dto.setEmployeId(s.getEmploye().getId());
        dto.setMontant(s.getMontant());
        dto.setDateDebut(s.getDateDebut());
        return dto;
    }
}