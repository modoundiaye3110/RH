package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.VisiteMedicaleDTO;
import com.rh.gestionrh.model.VisiteMedicale;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.VisiteMedicaleRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VisiteMedicaleService {
    private final VisiteMedicaleRepository visiteRepository;
    private final UserRepository userRepository;

    private VisiteMedicaleDTO toDTO(VisiteMedicale entity) {
        VisiteMedicaleDTO dto = new VisiteMedicaleDTO();
        dto.setId(entity.getId());
        dto.setEmployeId(entity.getEmploye().getId());
        dto.setEmployeNom(entity.getEmploye().getNom());
        dto.setEmployePrenom(entity.getEmploye().getPrenom());
        dto.setDateVisite(entity.getDateVisite());
        dto.setType(entity.getType());
        dto.setCommentaire(entity.getCommentaire());
        dto.setFichierUrl(entity.getFichierUrl());
        return dto;
    }

    private VisiteMedicale toEntity(VisiteMedicaleDTO dto) {
        VisiteMedicale entity = new VisiteMedicale();
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        entity.setEmploye(employe);
        entity.setDateVisite(dto.getDateVisite());
        entity.setType(dto.getType());
        entity.setCommentaire(dto.getCommentaire());
        entity.setFichierUrl(dto.getFichierUrl());
        return entity;
    }

    @Transactional
    public VisiteMedicaleDTO create(VisiteMedicaleDTO dto) {
        VisiteMedicale entity = toEntity(dto);
        VisiteMedicale saved = visiteRepository.save(entity);
        return toDTO(saved);
    }

    public List<VisiteMedicaleDTO> findAll() {
        return visiteRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<VisiteMedicaleDTO> findByEmploye(Long employeId) {
        return visiteRepository.findByEmployeId(employeId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public VisiteMedicaleDTO findById(Long id) {
        VisiteMedicale entity = visiteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Visite non trouvée"));
        return toDTO(entity);
    }

    @Transactional
    public VisiteMedicaleDTO update(Long id, VisiteMedicaleDTO dto) {
        VisiteMedicale existing = visiteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Visite non trouvée"));
        
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        existing.setEmploye(employe);
        existing.setDateVisite(dto.getDateVisite());
        existing.setType(dto.getType());
        existing.setCommentaire(dto.getCommentaire());
        existing.setFichierUrl(dto.getFichierUrl());
        
        VisiteMedicale updated = visiteRepository.save(existing);
        return toDTO(updated);
    }

    @Transactional
    public void delete(Long id) {
        visiteRepository.deleteById(id);
    }
}