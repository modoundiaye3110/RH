package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.CandidatDTO;
import com.rh.gestionrh.enums.EtapeCandidature;
import com.rh.gestionrh.service.CandidatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/candidats")
@RequiredArgsConstructor
public class CandidatController {
    private final CandidatService candidatService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<CandidatDTO>> getAll() {
        return ResponseEntity.ok(candidatService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<CandidatDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(candidatService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<CandidatDTO> create(@RequestBody CandidatDTO dto) {
        CandidatDTO created = candidatService.create(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}/etape")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<CandidatDTO> updateEtape(@PathVariable Long id, @RequestParam String etape) {
        EtapeCandidature etapeEnum = EtapeCandidature.valueOf(etape);
        CandidatDTO updated = candidatService.updateEtape(id, etapeEnum);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<CandidatDTO> update(@PathVariable Long id, @RequestBody CandidatDTO dto) {
        CandidatDTO updated = candidatService.update(id, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        candidatService.delete(id);
        return ResponseEntity.noContent().build();
    }
}