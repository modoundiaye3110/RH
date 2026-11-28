package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.VisiteMedicaleDTO;
import com.rh.gestionrh.service.VisiteMedicaleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/visites-medicales")
@RequiredArgsConstructor
public class VisiteMedicaleController {
    private final VisiteMedicaleService visiteService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH', 'MANAGER')")
    public ResponseEntity<List<VisiteMedicaleDTO>> getAll() {
        return ResponseEntity.ok(visiteService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH', 'MANAGER')")
    public ResponseEntity<VisiteMedicaleDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(visiteService.findById(id));
    }

    @GetMapping("/employe/{employeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH', 'MANAGER')")
    public ResponseEntity<List<VisiteMedicaleDTO>> getByEmploye(@PathVariable Long employeId) {
        return ResponseEntity.ok(visiteService.findByEmploye(employeId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<VisiteMedicaleDTO> create(@RequestBody VisiteMedicaleDTO dto) {
        VisiteMedicaleDTO created = visiteService.create(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<VisiteMedicaleDTO> update(@PathVariable Long id, @RequestBody VisiteMedicaleDTO dto) {
        return ResponseEntity.ok(visiteService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        visiteService.delete(id);
        return ResponseEntity.noContent().build();
    }
}