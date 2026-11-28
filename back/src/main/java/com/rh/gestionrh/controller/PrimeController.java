package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.PrimeDTO;
import com.rh.gestionrh.model.Prime;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.UserRepository;
import com.rh.gestionrh.service.PrimeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/primes")
@RequiredArgsConstructor
public class PrimeController {
    private final PrimeService primeService;
    private final UserRepository userRepository;

    @GetMapping("/{employeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<PrimeDTO>> getByEmploye(@PathVariable Long employeId) {
        List<Prime> primes = primeService.getPrimesByEmploye(employeId);
        return ResponseEntity.ok(primes.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @PostMapping
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<PrimeDTO> create(@RequestBody PrimeDTO dto) {
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        Prime prime = new Prime();
        prime.setEmploye(employe);
        prime.setMontant(dto.getMontant());
        prime.setMotif(dto.getMotif());
        prime.setDate(dto.getDate());
        Prime saved = primeService.create(prime);
        return ResponseEntity.ok(toDTO(saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<PrimeDTO> update(@PathVariable Long id, @RequestBody PrimeDTO dto) {
        Prime prime = new Prime();
        prime.setMontant(dto.getMontant());
        prime.setMotif(dto.getMotif());
        prime.setDate(dto.getDate());
        Prime updated = primeService.update(id, prime);
        return ResponseEntity.ok(toDTO(updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        primeService.delete(id);
        return ResponseEntity.noContent().build();
    }

    private PrimeDTO toDTO(Prime p) {
        PrimeDTO dto = new PrimeDTO();
        dto.setId(p.getId());
        dto.setEmployeId(p.getEmploye().getId());
        dto.setMontant(p.getMontant());
        dto.setMotif(p.getMotif());
        dto.setDate(p.getDate());
        return dto;
    }
}