package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.EvenementCalendrierDTO;
import com.rh.gestionrh.service.CalendrierService;
import com.rh.gestionrh.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/calendrier")
@RequiredArgsConstructor
public class CalendrierController {
    private final CalendrierService calendrierService;
    private final CurrentUserService currentUserService;

    @GetMapping("/evenements")
    @PreAuthorize("hasAnyRole('ADMIN','RH','MANAGER')")
    public ResponseEntity<List<EvenementCalendrierDTO>> getEvenements(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
        Long userId = currentUserService.getCurrentUserId();
        String role = currentUserService.getCurrentUserRole();
        return ResponseEntity.ok(calendrierService.getEvenements(debut, fin, userId, role));
    }
}