package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.AjustementSoldeDTO;
import com.rh.gestionrh.dto.SoldeCongeDTO;
import com.rh.gestionrh.model.SoldeConge;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.service.SoldeCongeService;
import com.rh.gestionrh.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/soldes-conge")
@RequiredArgsConstructor
public class SoldeCongeController {
    private final SoldeCongeService soldeCongeService;
    private final UserService userService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public List<SoldeCongeDTO> getAll() {
        return soldeCongeService.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public List<SoldeCongeDTO> getMySoldes() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        List<SoldeConge> soldes = soldeCongeService.findByEmploye(user.getId());
        return soldes.stream().map(this::toDTO).collect(Collectors.toList());
    }

    // 🔥 NOUVEAU : Récupérer les soldes de l'équipe du manager (via les groupes)
    @GetMapping("/equipe")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<SoldeCongeDTO>> getSoldesEquipe(Authentication authentication) {
        String email = authentication.getName();
        User manager = userService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Manager non trouvé"));

        // Récupérer les membres de l'équipe via les groupes
        List<User> equipe = userService.getEmployesByManagerGroups(manager.getId());
        List<Long> employeIds = equipe.stream().map(User::getId).collect(Collectors.toList());

        List<SoldeConge> soldes = soldeCongeService.findByEmployeIds(employeIds);
        List<SoldeCongeDTO> dtos = soldes.stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @PostMapping("/ajuster")
    @PreAuthorize("hasRole('ADMIN')")
    public SoldeCongeDTO ajuster(@RequestBody AjustementSoldeDTO dto) {
        SoldeConge solde = soldeCongeService.ajuster(dto.getUserId(), dto.getTypeCongeId(), dto.getAjustement());
        return toDTO(solde);
    }

    private SoldeCongeDTO toDTO(SoldeConge solde) {
        SoldeCongeDTO dto = new SoldeCongeDTO();
        dto.setId(solde.getId());
        dto.setEmployeId(solde.getEmploye().getId());
        dto.setEmployeNom(solde.getEmploye().getNom());
        dto.setEmployePrenom(solde.getEmploye().getPrenom());
        dto.setTypeCongeId(solde.getTypeConge().getId());
        dto.setTypeCongeNom(solde.getTypeConge().getNom());
        dto.setAnnee(solde.getAnnee());
        dto.setSoldeInitial(solde.getSoldeInitial());
        dto.setSoldePris(solde.getSoldePris());
        dto.setSoldeRestant(solde.getSoldeRestant());
        return dto;
    }
}