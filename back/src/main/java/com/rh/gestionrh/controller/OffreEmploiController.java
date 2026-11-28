package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.OffreEmploiDTO;
import com.rh.gestionrh.service.OffreEmploiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/offres-emploi")
@RequiredArgsConstructor
public class OffreEmploiController {
    private final OffreEmploiService offreService;

    // Récupérer toutes les offres (public)
    @GetMapping
    public ResponseEntity<List<OffreEmploiDTO>> getAll() {
        return ResponseEntity.ok(offreService.findAll());
    }

    // Récupérer une offre par ID (public)
    @GetMapping("/{id}")
    public ResponseEntity<OffreEmploiDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(offreService.findById(id));
    }

    // Créer une offre (Admin/RH)
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<OffreEmploiDTO> create(@RequestBody OffreEmploiDTO dto) {
        OffreEmploiDTO created = offreService.create(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // Mettre à jour une offre (Admin/RH)
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<OffreEmploiDTO> update(
            @PathVariable Long id,
            @RequestBody OffreEmploiDTO dto) {
        OffreEmploiDTO updated = offreService.update(id, dto);
        return ResponseEntity.ok(updated);
    }

    // Supprimer une offre (Admin/RH)
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        offreService.delete(id);
        return ResponseEntity.noContent().build();
    }
}