package com.rh.gestionrh.controller;

import com.rh.gestionrh.model.JourFerie;
import com.rh.gestionrh.service.JourFerieService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/jours-feries")
@RequiredArgsConstructor
public class JourFerieController {
    private final JourFerieService jourFerieService;

    @GetMapping
    public List<JourFerie> getByAnnee(@RequestParam int annee) {
        return jourFerieService.getByAnnee(annee);
    }

    @GetMapping("/check/{date}")
    public boolean isFerie(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return jourFerieService.isFerie(date);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public JourFerie ajouter(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                             @RequestParam String libelle) {
        return jourFerieService.ajouterJourFerie(date, libelle);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void supprimer(@PathVariable Long id) {
        jourFerieService.supprimerJourFerie(id);
    }
}