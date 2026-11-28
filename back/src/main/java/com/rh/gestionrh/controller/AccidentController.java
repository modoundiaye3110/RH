package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.AccidentTravailDTO;
import com.rh.gestionrh.service.AccidentTravailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/accidents")
@RequiredArgsConstructor
@Slf4j
public class AccidentController {
    private final AccidentTravailService accidentService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH', 'MANAGER')")
    public ResponseEntity<List<AccidentTravailDTO>> getAll() {
        return ResponseEntity.ok(accidentService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH', 'MANAGER')")
    public ResponseEntity<AccidentTravailDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(accidentService.findById(id));
    }

    @GetMapping("/employe/{employeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH', 'MANAGER')")
    public ResponseEntity<List<AccidentTravailDTO>> getByEmploye(@PathVariable Long employeId) {
        return ResponseEntity.ok(accidentService.findByEmploye(employeId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<?> create(@RequestBody AccidentTravailDTO dto) {
        log.info("📝 Requête de création d'accident : {}", dto);
        try {
            AccidentTravailDTO created = accidentService.create(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            log.error("❌ Erreur lors de la création : {}", e.getMessage(), e);
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            errorResponse.put("cause", e.getCause() != null ? e.getCause().toString() : "Aucune cause");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<AccidentTravailDTO> update(@PathVariable Long id, @RequestBody AccidentTravailDTO dto) {
        return ResponseEntity.ok(accidentService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        accidentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}