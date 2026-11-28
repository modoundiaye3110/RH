package com.rh.gestionrh.controller;

import com.rh.gestionrh.model.DepenseRH;
import com.rh.gestionrh.service.DepenseRHService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/depenses-rh")
@RequiredArgsConstructor
public class DepenseRHController {
    private final DepenseRHService depenseService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public List<DepenseRH> getAll() {
        return depenseService.findAll();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public DepenseRH create(@RequestBody DepenseRH depense) {
        return depenseService.create(depense);
    }

    @DeleteMapping("/{id}")
@PreAuthorize("hasAnyRole('ADMIN', 'RH')")
public ResponseEntity<Void> delete(@PathVariable Long id) {
    depenseService.delete(id);
    return ResponseEntity.noContent().build();
}
}