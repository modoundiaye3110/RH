package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.DemandeMutationCreateDTO;
import com.rh.gestionrh.dto.DemandeMutationDTO;
import com.rh.gestionrh.dto.ValidationRequestDTO;
import com.rh.gestionrh.model.DemandeMutation;
import com.rh.gestionrh.service.DemandeMutationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/mutations")
@RequiredArgsConstructor
public class DemandeMutationController {
    private final DemandeMutationService mutationService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<DemandeMutationDTO> creer(@Valid @RequestBody DemandeMutationCreateDTO dto) {
        DemandeMutation saved = mutationService.creerDemande(dto);
        return ResponseEntity.ok(toDTO(saved));
    }

    @GetMapping("/initiees")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DemandeMutationDTO>> getInitiees() {
        List<DemandeMutation> demandes = mutationService.getDemandesInitieesParCurrentUser();
        return ResponseEntity.ok(demandes.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @GetMapping("/toutes")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<DemandeMutationDTO>> getAll() {
        List<DemandeMutation> mutations = mutationService.findAll();
        return ResponseEntity.ok(mutations.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @PutMapping("/{id}/valider-rh")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<DemandeMutationDTO> validerRH(@PathVariable Long id, @RequestBody ValidationRequestDTO req) {
        DemandeMutation updated = mutationService.validerParRH(id, req.getCommentaire());
        return ResponseEntity.ok(toDTO(updated));
    }

    @PutMapping("/{id}/valider-admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DemandeMutationDTO> validerAdmin(@PathVariable Long id, @RequestBody ValidationRequestDTO req) {
        DemandeMutation updated = mutationService.validerParAdmin(id, req.getCommentaire());
        return ResponseEntity.ok(toDTO(updated));
    }

    @PutMapping("/{id}/refuser")
    @PreAuthorize("hasAnyRole('RH', 'ADMIN')")
    public ResponseEntity<DemandeMutationDTO> refuser(@PathVariable Long id, @RequestBody ValidationRequestDTO req) {
        DemandeMutation updated = mutationService.refuser(id, req.getCommentaire());
        return ResponseEntity.ok(toDTO(updated));
    }

    private DemandeMutationDTO toDTO(DemandeMutation m) {
        DemandeMutationDTO dto = new DemandeMutationDTO();
        dto.setId(m.getId());
        dto.setEmployeId(m.getEmploye().getId());
        dto.setEmployeNom(m.getEmploye().getNom());
        dto.setEmployePrenom(m.getEmploye().getPrenom());

        if (m.getInitiateur() != null) {
            dto.setInitiateurId(m.getInitiateur().getId());
            dto.setInitiateurNom(m.getInitiateur().getNom());
            dto.setInitiateurPrenom(m.getInitiateur().getPrenom());
        }

        dto.setType(m.getType().name());
        dto.setNouveauPoste(m.getNouveauPoste());
        dto.setNouveauService(m.getNouveauService());
        dto.setNouveauSalaire(m.getNouveauSalaire());
        dto.setMotif(m.getMotif());
        dto.setStatut(m.getStatut().name());
        dto.setCommentaireValidation(m.getCommentaireValidation());
        dto.setDateDemande(m.getDateDemande());
        dto.setDateValidationRH(m.getDateValidationRH());
        dto.setDateValidationAdmin(m.getDateValidationAdmin());
        dto.setRhValidateurId(m.getRhValidateurId());
        dto.setAdminValidateurId(m.getAdminValidateurId());

        return dto;
    }
}