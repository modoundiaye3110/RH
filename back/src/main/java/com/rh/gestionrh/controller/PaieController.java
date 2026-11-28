package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.FichePaieDTO;
import com.rh.gestionrh.dto.PaieRequestDTO;
import com.rh.gestionrh.model.FichePaie;
import com.rh.gestionrh.service.PaieService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/paie")
@RequiredArgsConstructor
public class PaieController {
    private final PaieService paieService;

    @PostMapping("/generer")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<FichePaie> genererFiche(@RequestBody PaieRequestDTO dto) {
        FichePaie fiche = paieService.genererFichePaie(dto);
        return ResponseEntity.ok(fiche);
    }

    @GetMapping("/historique/{employeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<FichePaieDTO>> getHistorique(@PathVariable Long employeId) {
        List<FichePaie> fiches = paieService.getHistorique(employeId);
        List<FichePaieDTO> dtos = fiches.stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/fiche/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<FichePaieDTO> getFiche(@PathVariable Long id) {
        FichePaie fiche = paieService.getFiche(id);
        return ResponseEntity.ok(toDTO(fiche));
    }

    @PostMapping("/sont-payes")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<Boolean> sontPayes(@RequestBody PaieRequestDTO dto) {
        return ResponseEntity.ok(paieService.sontPayes(dto.getEmployeId(), dto.getAnnee(), dto.getMois()));
    }

    private FichePaieDTO toDTO(FichePaie fiche) {
        return new FichePaieDTO(
            fiche.getId(),
            fiche.getEmploye().getId(),
            fiche.getEmploye().getNom() + " " + fiche.getEmploye().getPrenom(),
            fiche.getMois(),
            fiche.getAnnee(),
            fiche.getSalaireBase(),
            fiche.getTotalPrimes(),
            fiche.getTotalDeductions(),
            fiche.getNetAPayer(),
            fiche.getContenuPdf()
        );
    }
}