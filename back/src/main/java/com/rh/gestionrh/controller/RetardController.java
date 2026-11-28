package com.rh.gestionrh.controller;

import com.rh.gestionrh.model.Retard;
import com.rh.gestionrh.service.RetardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/retards")
@RequiredArgsConstructor
public class RetardController {
    private final RetardService retardService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public Retard create(@RequestBody Retard retard) {
        return retardService.save(retard);
    }

    @GetMapping("/employe/{employeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH', 'MANAGER')")
    public List<Retard> getByEmploye(@PathVariable Long employeId) {
        return retardService.getByEmploye(employeId);
    }
}