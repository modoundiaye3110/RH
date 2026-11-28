package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.DocumentCreateDTO;
import com.rh.gestionrh.model.Document;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.enums.TypeDocumentCible;
import com.rh.gestionrh.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DocumentService {
    private final DocumentRepository documentRepository;
    private final UserService userService;

    // Récupérer tous les documents
    public List<Document> findAll() {
        return documentRepository.findAll();
    }

    // Créer un nouveau document (sans envoi)
    @Transactional
    public Document createDocument(DocumentCreateDTO dto, User auteur) {
        Document doc = new Document();
        doc.setNom(dto.getNom());
        doc.setType(dto.getType());
        doc.setUrl(dto.getUrl());
        doc.setAuteur(auteur);
        doc.setDateEnvoi(null); // pas encore envoyé
        doc.setCible(null);
        doc.setCibleId(null);
        return documentRepository.save(doc);
    }

    // Envoyer un document à tous
    @Transactional
    public Document envoyerDocumentATous(Long documentId, Long auteurId) {
        Document doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document non trouvé"));
        doc.setAuteur(userService.findById(auteurId)
                .orElseThrow(() -> new RuntimeException("Auteur non trouvé")));
        doc.setCible(TypeDocumentCible.TOUS);
        doc.setDateEnvoi(LocalDate.now());
        return documentRepository.save(doc);
    }

    // Envoyer un document à un groupe
    @Transactional
    public Document envoyerDocumentAGroupe(Long documentId, Long groupeId, Long auteurId) {
        Document doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document non trouvé"));
        doc.setAuteur(userService.findById(auteurId)
                .orElseThrow(() -> new RuntimeException("Auteur non trouvé")));
        doc.setCible(TypeDocumentCible.GROUPE);
        doc.setCibleId(groupeId);
        doc.setDateEnvoi(LocalDate.now());
        return documentRepository.save(doc);
    }

    // Envoyer un document à un employé spécifique
    @Transactional
    public Document envoyerDocumentAEmploye(Long documentId, Long employeId, Long auteurId) {
        Document doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document non trouvé"));
        doc.setAuteur(userService.findById(auteurId)
                .orElseThrow(() -> new RuntimeException("Auteur non trouvé")));
        doc.setCible(TypeDocumentCible.EMPLOYE);
        doc.setCibleId(employeId);
        doc.setDateEnvoi(LocalDate.now());
        return documentRepository.save(doc);
    }

    // Récupérer les documents accessibles à un employé (reçus)
    public List<Document> getDocumentsRecusParEmploye(Long employeId) {
        return documentRepository.findDocumentsAccessiblesParEmploye(employeId);
    }

    // Supprimer un document
    @Transactional
    public void deleteDocument(Long id) {
        documentRepository.deleteById(id);
    }
}