package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.CandidatDTO;
import com.rh.gestionrh.model.Candidat;
import com.rh.gestionrh.model.OffreEmploi;
import com.rh.gestionrh.enums.EtapeCandidature;
import com.rh.gestionrh.repository.CandidatRepository;
import com.rh.gestionrh.repository.OffreEmploiRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CandidatService {
    private final CandidatRepository candidatRepository;
    private final OffreEmploiRepository offreRepository;

    // Convertir Entité -> DTO
    private CandidatDTO toDTO(Candidat entity) {
        CandidatDTO dto = new CandidatDTO();
        dto.setId(entity.getId());
        dto.setOffreId(entity.getOffre() != null ? entity.getOffre().getId() : null);
        dto.setNom(entity.getNom());
        dto.setPrenom(entity.getPrenom());
        dto.setEmail(entity.getEmail());
        dto.setTelephone(entity.getTelephone());
        dto.setCvUrl(entity.getCvUrl());
        dto.setEtape(entity.getEtape() != null ? entity.getEtape().name() : null);
        dto.setNotes(entity.getNotes());
        dto.setDateCandidature(entity.getDateCandidature());
        return dto;
    }

    // Convertir DTO -> Entité (sans ID)
    private Candidat toEntity(CandidatDTO dto) {
        Candidat entity = new Candidat();
        if (dto.getOffreId() != null) {
            OffreEmploi offre = offreRepository.findById(dto.getOffreId())
                    .orElseThrow(() -> new RuntimeException("Offre non trouvée"));
            entity.setOffre(offre);
        }
        entity.setNom(dto.getNom());
        entity.setPrenom(dto.getPrenom());
        entity.setEmail(dto.getEmail());
        entity.setTelephone(dto.getTelephone());
        entity.setCvUrl(dto.getCvUrl());
        if (dto.getEtape() != null) {
            entity.setEtape(EtapeCandidature.valueOf(dto.getEtape()));
        }
        entity.setNotes(dto.getNotes());
        entity.setDateCandidature(dto.getDateCandidature());
        return entity;
    }

    @Transactional
    public CandidatDTO create(CandidatDTO dto) {
        Candidat entity = toEntity(dto);
        entity.setDateCandidature(LocalDate.now());
        if (entity.getEtape() == null) {
            entity.setEtape(EtapeCandidature.SOURCING);
        }
        Candidat saved = candidatRepository.save(entity);
        return toDTO(saved);
    }

    public List<CandidatDTO> findAll() {
        return candidatRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public CandidatDTO findById(Long id) {
        Candidat entity = candidatRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Candidat non trouvé"));
        return toDTO(entity);
    }

    @Transactional
    public CandidatDTO updateEtape(Long id, EtapeCandidature etape) {
        Candidat entity = candidatRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Candidat non trouvé"));
        entity.setEtape(etape);
        Candidat updated = candidatRepository.save(entity);
        return toDTO(updated);
    }

    @Transactional
    public CandidatDTO update(Long id, CandidatDTO dto) {
        Candidat existing = candidatRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Candidat non trouvé"));
        existing.setNom(dto.getNom());
        existing.setPrenom(dto.getPrenom());
        existing.setEmail(dto.getEmail());
        existing.setTelephone(dto.getTelephone());
        existing.setCvUrl(dto.getCvUrl());
        if (dto.getEtape() != null) {
            existing.setEtape(EtapeCandidature.valueOf(dto.getEtape()));
        }
        existing.setNotes(dto.getNotes());
        // On ne modifie pas la date de candidature
        Candidat updated = candidatRepository.save(existing);
        return toDTO(updated);
    }

    @Transactional
    public void delete(Long id) {
        Candidat entity = candidatRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Candidat non trouvé"));
        candidatRepository.delete(entity);
    }
}