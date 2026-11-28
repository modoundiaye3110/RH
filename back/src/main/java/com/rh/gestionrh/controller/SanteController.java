package com.rh.gestionrh.controller;

import com.rh.gestionrh.model.AccidentTravail;
import com.rh.gestionrh.model.Maladie;
import com.rh.gestionrh.model.VisiteMedicale;
import com.rh.gestionrh.service.SanteService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/sante")
@RequiredArgsConstructor
public class SanteController {
    private final SanteService santeService;

    // Accidents
    @GetMapping("/accidents")
    @PreAuthorize("hasAnyRole('ADMIN','RH','MANAGER')")
    public List<AccidentTravail> getAccidents() {
        return santeService.getAllAccidents();
    }

    @PostMapping("/accidents")
    @PreAuthorize("hasAnyRole('ADMIN','RH')")
    public AccidentTravail createAccident(@RequestBody AccidentTravail accident) {
        return santeService.createAccident(accident);
    }

    // Maladies
    @GetMapping("/maladies")
    @PreAuthorize("hasAnyRole('ADMIN','RH','MANAGER')")
    public List<Maladie> getMaladies() {
        return santeService.getAllMaladies();
    }

    @PostMapping("/maladies")
    @PreAuthorize("hasAnyRole('ADMIN','RH')")
    public Maladie createMaladie(@RequestBody Maladie maladie) {
        return santeService.createMaladie(maladie);
    }

    // Visites médicales
    @GetMapping("/visites")
    @PreAuthorize("hasAnyRole('ADMIN','RH','MANAGER')")
    public List<VisiteMedicale> getVisites() {
        return santeService.getAllVisites();
    }

    @PostMapping("/visites")
    @PreAuthorize("hasAnyRole('ADMIN','RH')")
    public VisiteMedicale createVisite(@RequestBody VisiteMedicale visite) {
        return santeService.createVisite(visite);
    }
}