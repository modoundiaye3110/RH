package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.DemandeCongeCreateDTO;
import com.rh.gestionrh.dto.DemandeCongeDTO;
import com.rh.gestionrh.dto.ValidationRequestDTO;
import com.rh.gestionrh.model.DemandeConge;
import com.rh.gestionrh.service.DemandeCongeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/conges")
@RequiredArgsConstructor
public class DemandeCongeController {
    private final DemandeCongeService congeService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<DemandeCongeDTO> creer(@RequestBody DemandeCongeCreateDTO dto) {
        DemandeConge created = congeService.creerDemande(dto);
        return ResponseEntity.ok(toDTO(created));
    }

    @GetMapping("/mes-demandes")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DemandeCongeDTO>> mesDemandes() {
        List<DemandeConge> conges = congeService.getDemandesByCurrentUser();
        List<DemandeCongeDTO> dtos = conges.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/a-traiter/manager")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<DemandeCongeDTO>> demandesManager() {
        List<DemandeConge> conges = congeService.getDemandesPourManager();
        List<DemandeCongeDTO> dtos = conges.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/a-traiter/rh")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<List<DemandeCongeDTO>> demandesRH() {
        List<DemandeConge> conges = congeService.getDemandesPourRH();
        List<DemandeCongeDTO> dtos = conges.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<DemandeCongeDTO>> getAllConges() {
        List<DemandeConge> conges = congeService.getAllConges();
        List<DemandeCongeDTO> dtos = conges.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @PutMapping("/{id}/valider-manager")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<DemandeCongeDTO> validerManager(@PathVariable Long id, @RequestBody ValidationRequestDTO req) {
        DemandeConge updated = congeService.validerParManager(id, req.getCommentaire());
        return ResponseEntity.ok(toDTO(updated));
    }

    @PutMapping("/{id}/valider-rh")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<DemandeCongeDTO> validerRH(@PathVariable Long id, @RequestBody ValidationRequestDTO req) {
        DemandeConge updated = congeService.validerParRH(id, req.getCommentaire());
        return ResponseEntity.ok(toDTO(updated));
    }

    @PutMapping("/{id}/refuser")
    @PreAuthorize("hasAnyRole('MANAGER','RH')")
    public ResponseEntity<DemandeCongeDTO> refuser(@PathVariable Long id, @RequestBody ValidationRequestDTO req) {
        DemandeConge updated = congeService.refuser(id, req.getCommentaire());
        return ResponseEntity.ok(toDTO(updated));
    }

    private DemandeCongeDTO toDTO(DemandeConge demande) {
        DemandeCongeDTO dto = new DemandeCongeDTO();
        dto.setId(demande.getId());
        dto.setUserId(demande.getEmploye().getId());
        dto.setEmployeNom(demande.getEmploye().getNom());
        dto.setEmployePrenom(demande.getEmploye().getPrenom());
        dto.setTypeCongeId(demande.getTypeConge().getId());
        dto.setTypeCongeNom(demande.getTypeConge().getNom());
        dto.setDateDebut(demande.getDateDebut());
        dto.setDateFin(demande.getDateFin());
        dto.setNbJours(demande.getNbJours());
        dto.setMotif(demande.getMotif());
        dto.setStatut(demande.getStatut().name());
        return dto;
    }
}