package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.DashboardAdminDTO;
import com.rh.gestionrh.dto.DashboardManagerDTO;
import com.rh.gestionrh.dto.DashboardRHDTO;
import com.rh.gestionrh.service.CurrentUserService;
import com.rh.gestionrh.service.StatistiquesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final StatistiquesService statsService;
    private final CurrentUserService currentUserService;

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardAdminDTO> getAdminDashboard() {
        return ResponseEntity.ok(statsService.getDashboardAdmin());
    }

    @GetMapping("/rh")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<DashboardRHDTO> getRHDashboard() {
        return ResponseEntity.ok(statsService.getDashboardRH());
    }

    @GetMapping("/manager")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<DashboardManagerDTO> getManagerDashboard() {
        Long managerId = currentUserService.getCurrentUserId();
        return ResponseEntity.ok(statsService.getDashboardManager(managerId));
    }
}