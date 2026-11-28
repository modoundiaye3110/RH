package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.ContratCreateDTO;
import com.rh.gestionrh.dto.RenouvellementRequestDTO;
import com.rh.gestionrh.dto.ResiliationRequestDTO;
import com.rh.gestionrh.enums.StatutContrat;
import com.rh.gestionrh.model.Contrat;
import com.rh.gestionrh.model.DocumentContrat;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.ContratRepository;
import com.rh.gestionrh.repository.DocumentContratRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ContratService {
    private final ContratRepository contratRepository;
    private final DocumentContratRepository documentContratRepository;
    private final UserRepository userRepository;

    public List<Contrat> findAll() {
        return contratRepository.findAll();
    }

    public Contrat findById(Long id) {
        return contratRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contrat non trouvé"));
    }

    public List<Contrat> getExpirantBientot() {
        return contratRepository.findByDateFinBefore(LocalDate.now().plusMonths(1));
    }

    @Transactional
    public Contrat create(ContratCreateDTO dto) {
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        Contrat contrat = new Contrat();
        contrat.setEmploye(employe);
        contrat.setTypeContrat(dto.getTypeContrat());
        contrat.setDateDebut(dto.getDateDebut());
        contrat.setDateFin(dto.getDateFin());
        contrat.setStatut(StatutContrat.ACTIF.name());
        contrat.setDocuments(new ArrayList<>());

        // Si un document initial est fourni, le sauvegarder
        if (dto.getDocumentBase64() != null && !dto.getDocumentBase64().isEmpty()) {
            DocumentContrat doc = new DocumentContrat();
            doc.setContrat(contrat);
            doc.setNom("Contrat initial.pdf");
            doc.setType("INITIAL");
            doc.setDate(LocalDate.now());
            doc.setContenuBase64(dto.getDocumentBase64());
            contrat.getDocuments().add(doc);
        }

        return contratRepository.save(contrat);
    }

    @Transactional
    public Contrat renouveler(Long id, RenouvellementRequestDTO dto) {
        Contrat contrat = findById(id);
        if (StatutContrat.RESILIE.name().equals(contrat.getStatut()) || StatutContrat.EXPIRE.name().equals(contrat.getStatut())) {
            throw new IllegalStateException("Ce contrat ne peut pas être renouvelé");
        }
        LocalDate nouvelleFin = contrat.getDateFin().plusYears(dto.getAnnees());
        contrat.setDateFin(nouvelleFin);
        contrat.setStatut(StatutContrat.RENOUVELE.name());

        // Ajouter le document de renouvellement
        if (dto.getDocumentBase64() != null && !dto.getDocumentBase64().isEmpty()) {
            DocumentContrat doc = new DocumentContrat();
            doc.setContrat(contrat);
            doc.setNom("Renouvellement - " + contrat.getEmploye().getNom() + ".pdf");
            doc.setType("RENOUVELEMENT");
            doc.setDate(LocalDate.now());
            doc.setContenuBase64(dto.getDocumentBase64());
            contrat.getDocuments().add(doc);
        }
        return contratRepository.save(contrat);
    }

    @Transactional
    public Contrat resilier(Long id, ResiliationRequestDTO dto) {
        Contrat contrat = findById(id);
        if (StatutContrat.RESILIE.name().equals(contrat.getStatut())) {
            throw new IllegalStateException("Ce contrat est déjà résilié");
        }
        contrat.setStatut(StatutContrat.RESILIE.name());

        // Ajouter le document de résiliation
        if (dto.getDocumentBase64() != null && !dto.getDocumentBase64().isEmpty()) {
            DocumentContrat doc = new DocumentContrat();
            doc.setContrat(contrat);
            doc.setNom("Résiliation - " + contrat.getEmploye().getNom() + ".pdf");
            doc.setType("RESILIATION");
            doc.setDate(LocalDate.now());
            doc.setContenuBase64(dto.getDocumentBase64());
            contrat.getDocuments().add(doc);
        }
        return contratRepository.save(contrat);
    }

    @Transactional
    public void delete(Long id) {
        Contrat contrat = findById(id);
        contratRepository.delete(contrat);
    }
}