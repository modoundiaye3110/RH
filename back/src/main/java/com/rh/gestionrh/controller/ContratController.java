package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.*;
import com.rh.gestionrh.model.Contrat;
import com.rh.gestionrh.model.DocumentContrat;
import com.rh.gestionrh.service.ContratService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/contrats")
@RequiredArgsConstructor
public class ContratController {
    private final ContratService contratService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<ContratDTO>> getAll() {
        List<Contrat> contrats = contratService.findAll();
        List<ContratDTO> dtos = contrats.stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/expirant-bientot")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<ContratDTO>> getExpirantBientot() {
        List<Contrat> contrats = contratService.getExpirantBientot();
        List<ContratDTO> dtos = contrats.stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<ContratDTO> getById(@PathVariable Long id) {
        Contrat contrat = contratService.findById(id);
        return ResponseEntity.ok(toDTO(contrat));
    }

    @PostMapping
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<ContratDTO> create(@RequestBody ContratCreateDTO dto) {
        Contrat contrat = contratService.create(dto);
        return ResponseEntity.ok(toDTO(contrat));
    }

    @PutMapping("/{id}/renouveler")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<ContratDTO> renouveler(@PathVariable Long id, @RequestBody RenouvellementRequestDTO dto) {
        Contrat contrat = contratService.renouveler(id, dto);
        return ResponseEntity.ok(toDTO(contrat));
    }

    @PutMapping("/{id}/resilier")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<ContratDTO> resilier(@PathVariable Long id, @RequestBody ResiliationRequestDTO dto) {
        Contrat contrat = contratService.resilier(id, dto);
        return ResponseEntity.ok(toDTO(contrat));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('RH')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        contratService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/documents")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<DocumentContratDTO>> getDocuments(@PathVariable Long id) {
        Contrat contrat = contratService.findById(id);
        List<DocumentContratDTO> dtos = contrat.getDocuments().stream().map(this::toDocumentDTO).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    private ContratDTO toDTO(Contrat contrat) {
        ContratDTO dto = new ContratDTO();
        dto.setId(contrat.getId());
        if (contrat.getEmploye() != null) {
            dto.setEmployeId(contrat.getEmploye().getId());
            dto.setEmployeNom(contrat.getEmploye().getNom());
            dto.setEmployePrenom(contrat.getEmploye().getPrenom());
        }
        dto.setTypeContrat(contrat.getTypeContrat());
        dto.setDateDebut(contrat.getDateDebut());
        dto.setDateFin(contrat.getDateFin());
        dto.setStatut(contrat.getStatut());
        dto.setDocuments(contrat.getDocuments().stream().map(this::toDocumentDTO).collect(Collectors.toList()));
        return dto;
    }

    private DocumentContratDTO toDocumentDTO(DocumentContrat doc) {
        DocumentContratDTO dto = new DocumentContratDTO();
        dto.setId(doc.getId());
        dto.setNom(doc.getNom());
        dto.setType(doc.getType());
        dto.setDate(doc.getDate());
        dto.setContenuBase64(doc.getContenuBase64());
        return dto;
    }
}