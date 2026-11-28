package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.NoteFraisCreateDTO;
import com.rh.gestionrh.dto.NoteFraisDTO;
import com.rh.gestionrh.dto.ValidationRequestDTO;
import com.rh.gestionrh.model.NoteFrais;
import com.rh.gestionrh.service.NoteFraisService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notes-frais")
@RequiredArgsConstructor
public class NoteFraisController {
    private final NoteFraisService noteService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<NoteFraisDTO> soumettre(@RequestBody NoteFraisCreateDTO dto) {
        NoteFrais created = noteService.soumettre(dto);
        return ResponseEntity.ok(toDTO(created));
    }

    @GetMapping("/mes-notes")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<NoteFraisDTO>> mesNotes() {
        List<NoteFrais> notes = noteService.getNotesByCurrentUser();
        List<NoteFraisDTO> dtos = notes.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/a-traiter/manager")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<NoteFraisDTO>> notesManager() {
        List<NoteFrais> notes = noteService.getNotesPourManager();
        List<NoteFraisDTO> dtos = notes.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/a-traiter/rh")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<List<NoteFraisDTO>> notesRH() {
        List<NoteFrais> notes = noteService.getNotesPourRH();
        List<NoteFraisDTO> dtos = notes.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<NoteFraisDTO>> getAll() {
        List<NoteFrais> notes = noteService.findAll();
        List<NoteFraisDTO> dtos = notes.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @PutMapping("/{id}/valider-manager")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<NoteFraisDTO> validerManager(@PathVariable Long id, @RequestBody ValidationRequestDTO req) {
        NoteFrais updated = noteService.validerParManager(id, req.getCommentaire());
        return ResponseEntity.ok(toDTO(updated));
    }

    @PutMapping("/{id}/rembourser")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<NoteFraisDTO> rembourser(@PathVariable Long id) {
        NoteFrais updated = noteService.rembourser(id);
        return ResponseEntity.ok(toDTO(updated));
    }

    @PutMapping("/{id}/refuser")
    @PreAuthorize("hasAnyRole('MANAGER','RH')")
    public ResponseEntity<NoteFraisDTO> refuser(@PathVariable Long id, @RequestBody ValidationRequestDTO req) {
        NoteFrais updated = noteService.refuser(id, req.getCommentaire());
        return ResponseEntity.ok(toDTO(updated));
    }

    private NoteFraisDTO toDTO(NoteFrais n) {
        NoteFraisDTO dto = new NoteFraisDTO();
        dto.setId(n.getId());
        dto.setUserId(n.getEmploye().getId());
        dto.setEmployeNom(n.getEmploye().getNom());
        dto.setEmployePrenom(n.getEmploye().getPrenom());
        dto.setCategorieId(n.getCategorie().getId());
        dto.setCategorieNom(n.getCategorie().getNom());
        dto.setMontant(n.getMontant());
        dto.setMotif(n.getMotif());
        dto.setStatut(n.getStatut().name());
        dto.setCreatedAt(n.getCreatedAt());
        dto.setDateRemboursement(n.getDateRemboursement());
        return dto;
    }
}