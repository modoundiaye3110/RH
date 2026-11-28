package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.MaladieDTO;
import com.rh.gestionrh.service.MaladieService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/maladies")
@RequiredArgsConstructor
public class MaladieController {
    private final MaladieService maladieService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH', 'MANAGER')")
    public ResponseEntity<List<MaladieDTO>> getAll() {
        return ResponseEntity.ok(maladieService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH', 'MANAGER')")
    public ResponseEntity<MaladieDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(maladieService.findById(id));
    }

    @GetMapping("/employe/{employeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH', 'MANAGER')")
    public ResponseEntity<List<MaladieDTO>> getByEmploye(@PathVariable Long employeId) {
        return ResponseEntity.ok(maladieService.findByEmploye(employeId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<MaladieDTO> create(@RequestBody MaladieDTO dto) {
        MaladieDTO created = maladieService.create(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<MaladieDTO> update(@PathVariable Long id, @RequestBody MaladieDTO dto) {
        return ResponseEntity.ok(maladieService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        maladieService.delete(id);
        return ResponseEntity.noContent().build();
    }
}