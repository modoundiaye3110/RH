package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.OffreEmploiDTO;
import com.rh.gestionrh.model.OffreEmploi;
import com.rh.gestionrh.enums.StatutOffreEmploi;
import com.rh.gestionrh.repository.OffreEmploiRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OffreEmploiService {
    private final OffreEmploiRepository offreRepository;

    // Convertir Entité -> DTO (avec normalisation du statut pour l'affichage)
    private OffreEmploiDTO toDTO(OffreEmploi entity) {
        OffreEmploiDTO dto = new OffreEmploiDTO();
        dto.setId(entity.getId());
        dto.setTitre(entity.getTitre());
        dto.setDescription(entity.getDescription());
        dto.setService(entity.getService());
        dto.setTypeContrat(entity.getTypeContrat());
        dto.setDatePublication(entity.getDatePublication());
        
        // Normalisation du statut pour l'affichage
        String statut = entity.getStatut();
        if ("OUVERTE".equals(statut)) {
            dto.setStatut("Ouverte");
        } else if ("FERMEE".equals(statut)) {
            dto.setStatut("Fermée");
        } else {
            dto.setStatut(statut);
        }
        return dto;
    }

    // Convertir DTO -> Entité (stockage en majuscules)
    private OffreEmploi toEntity(OffreEmploiDTO dto) {
        OffreEmploi entity = new OffreEmploi();
        entity.setTitre(dto.getTitre());
        entity.setDescription(dto.getDescription());
        entity.setService(dto.getService());
        entity.setTypeContrat(dto.getTypeContrat());
        // Normalisation : stocker en majuscules
        if (dto.getStatut() != null) {
            entity.setStatut(dto.getStatut().toUpperCase());
        }
        return entity;
    }

    // Créer une offre
    @Transactional
    public OffreEmploiDTO create(OffreEmploiDTO dto) {
        OffreEmploi entity = toEntity(dto);
        entity.setDatePublication(LocalDate.now());
        // Forcer le statut à OUVERTE pour une nouvelle offre
        entity.setStatut(StatutOffreEmploi.OUVERTE.name());
        OffreEmploi saved = offreRepository.save(entity);
        return toDTO(saved);
    }

    // Récupérer toutes les offres
    public List<OffreEmploiDTO> findAll() {
        return offreRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // Récupérer une offre par ID
    public OffreEmploiDTO findById(Long id) {
        OffreEmploi entity = offreRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offre non trouvée avec l'id " + id));
        return toDTO(entity);
    }

    // Mettre à jour une offre
    @Transactional
    public OffreEmploiDTO update(Long id, OffreEmploiDTO dto) {
        OffreEmploi existing = offreRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offre non trouvée avec l'id " + id));
        
        existing.setTitre(dto.getTitre());
        existing.setDescription(dto.getDescription());
        existing.setService(dto.getService());
        existing.setTypeContrat(dto.getTypeContrat());
        // Normalisation : stocker en majuscules
        if (dto.getStatut() != null) {
            existing.setStatut(dto.getStatut().toUpperCase());
        }
        
        OffreEmploi updated = offreRepository.save(existing);
        return toDTO(updated);
    }

    // Supprimer une offre
    @Transactional
    public void delete(Long id) {
        OffreEmploi entity = offreRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offre non trouvée avec l'id " + id));
        offreRepository.delete(entity);
    }
}