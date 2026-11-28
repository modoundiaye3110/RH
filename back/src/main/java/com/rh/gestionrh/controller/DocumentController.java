package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.DocumentCreateDTO;
import com.rh.gestionrh.model.Document;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.service.CurrentUserService;
import com.rh.gestionrh.service.DocumentService;
import com.rh.gestionrh.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {
    private final DocumentService documentService;
    private final CurrentUserService currentUserService;
    private final UserService userService;

    // Récupérer tous les documents (admin/RH)
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<List<Document>> getAll() {
        return ResponseEntity.ok(documentService.findAll());
    }

    // Récupérer les documents reçus par l'utilisateur connecté
    @GetMapping("/recus")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<Document>> getRecus() {
        Long userId = currentUserService.getCurrentUserId();
        return ResponseEntity.ok(documentService.getDocumentsRecusParEmploye(userId));
    }

    // Créer un nouveau document (admin/RH)
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<Document> createDocument(@RequestBody DocumentCreateDTO dto) {
        Long userId = currentUserService.getCurrentUserId();
        User auteur = userService.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        Document doc = documentService.createDocument(dto, auteur);
        return ResponseEntity.ok(doc);
    }

    // Envoyer un document à tous les utilisateurs
    @PostMapping("/envoyer-tous/{documentId}")
    @PreAuthorize("hasAnyRole('ADMIN','RH')")
    public ResponseEntity<Document> envoyerATous(@PathVariable Long documentId) {
        return ResponseEntity.ok(documentService.envoyerDocumentATous(documentId, currentUserService.getCurrentUserId()));
    }

    // Envoyer un document à un groupe
    @PostMapping("/envoyer-groupe/{documentId}/{groupeId}")
    @PreAuthorize("hasAnyRole('ADMIN','RH')")
    public ResponseEntity<Document> envoyerAGroupe(@PathVariable Long documentId, @PathVariable Long groupeId) {
        return ResponseEntity.ok(documentService.envoyerDocumentAGroupe(documentId, groupeId, currentUserService.getCurrentUserId()));
    }

    // Envoyer un document à un employé spécifique
    @PostMapping("/envoyer-employe/{documentId}/{employeId}")
    @PreAuthorize("hasAnyRole('ADMIN','RH')")
    public ResponseEntity<Document> envoyerAEmploye(@PathVariable Long documentId, @PathVariable Long employeId) {
        return ResponseEntity.ok(documentService.envoyerDocumentAEmploye(documentId, employeId, currentUserService.getCurrentUserId()));
    }

    // Supprimer un document
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        documentService.deleteDocument(id);
        return ResponseEntity.noContent().build();
    }
}