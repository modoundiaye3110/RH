package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.DepartCreateDTO;
import com.rh.gestionrh.dto.DepartDTO;
import com.rh.gestionrh.dto.ValidationRequestDTO;
import com.rh.gestionrh.model.Depart;
import com.rh.gestionrh.service.DepartService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/departs")
@RequiredArgsConstructor
@Slf4j
public class DepartController {
    private final DepartService departService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<DepartDTO> create(@RequestBody DepartCreateDTO dto) {
        Depart depart = departService.create(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(depart));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<DepartDTO>> getAll() {
        List<Depart> departs = departService.findAll();
        List<DepartDTO> dtos = departs.stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<DepartDTO> getById(@PathVariable Long id) {
        Depart depart = departService.findById(id);
        return ResponseEntity.ok(toDTO(depart));
    }

    @PutMapping("/{id}/valider-rh")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<DepartDTO> validerRH(@PathVariable Long id, @RequestBody ValidationRequestDTO req) {
        log.info("Validation RH du départ {}", id);
        Depart depart = departService.validerRH(id, req.getCommentaire());
        return ResponseEntity.ok(toDTO(depart));
    }

    @PutMapping("/{id}/valider-admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DepartDTO> validerAdmin(@PathVariable Long id, @RequestBody ValidationRequestDTO req) {
        log.info("Validation Admin du départ {}", id);
        Depart depart = departService.validerAdmin(id, req.getCommentaire());
        return ResponseEntity.ok(toDTO(depart));
    }

    @PutMapping("/{id}/refuser")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<DepartDTO> refuser(@PathVariable Long id, @RequestBody ValidationRequestDTO req) {
        log.info("Refus du départ {}", id);
        Depart depart = departService.refuser(id, req.getCommentaire());
        return ResponseEntity.ok(toDTO(depart));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        departService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/finalise")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<Boolean> isFinalise(@PathVariable Long id) {
        return ResponseEntity.ok(departService.isFinalise(id));
    }

    private DepartDTO toDTO(Depart depart) {
        DepartDTO dto = new DepartDTO();
        dto.setId(depart.getId());
        if (depart.getEmploye() != null) {
            dto.setEmployeId(depart.getEmploye().getId());
            dto.setEmployeNom(depart.getEmploye().getNom());
            dto.setEmployePrenom(depart.getEmploye().getPrenom());
        }
        dto.setType(depart.getType() != null ? depart.getType().name() : null);
        dto.setDatePreavis(depart.getDatePreavis());
        dto.setDateEffet(depart.getDateEffet());
        dto.setMotif(depart.getMotif());
        dto.setEntretienSortie(depart.getEntretienSortie());
        dto.setStatut(depart.getStatut() != null ? depart.getStatut().name() : null);
        dto.setCommentaireValidation(depart.getCommentaireValidation());
        dto.setDateValidationRH(depart.getDateValidationRH());
        dto.setDateValidationAdmin(depart.getDateValidationAdmin());
        dto.setRhValidateurId(depart.getRhValidateurId());
        dto.setAdminValidateurId(depart.getAdminValidateurId());
        dto.setRefuseurId(depart.getRefuseurId());
        return dto;
    }
}