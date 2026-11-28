package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.DeductionDTO;
import com.rh.gestionrh.model.Deduction;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.UserRepository;
import com.rh.gestionrh.service.DeductionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/deductions")
@RequiredArgsConstructor
public class DeductionController {
    private final DeductionService deductionService;
    private final UserRepository userRepository;

    @GetMapping("/{employeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<DeductionDTO>> getByEmploye(@PathVariable Long employeId) {
        List<Deduction> deductions = deductionService.getDeductionsByEmploye(employeId);
        return ResponseEntity.ok(deductions.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @PostMapping
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<DeductionDTO> create(@RequestBody DeductionDTO dto) {
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        Deduction deduction = new Deduction();
        deduction.setEmploye(employe);
        deduction.setMontant(dto.getMontant());
        deduction.setMotif(dto.getMotif());
        deduction.setDate(dto.getDate());
        Deduction saved = deductionService.create(deduction);
        return ResponseEntity.ok(toDTO(saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<DeductionDTO> update(@PathVariable Long id, @RequestBody DeductionDTO dto) {
        Deduction deduction = new Deduction();
        deduction.setMontant(dto.getMontant());
        deduction.setMotif(dto.getMotif());
        deduction.setDate(dto.getDate());
        Deduction updated = deductionService.update(id, deduction);
        return ResponseEntity.ok(toDTO(updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        deductionService.delete(id);
        return ResponseEntity.noContent().build();
    }

    private DeductionDTO toDTO(Deduction d) {
        DeductionDTO dto = new DeductionDTO();
        dto.setId(d.getId());
        dto.setEmployeId(d.getEmploye().getId());
        dto.setMontant(d.getMontant());
        dto.setMotif(d.getMotif());
        dto.setDate(d.getDate());
        return dto;
    }
}