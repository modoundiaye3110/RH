package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.AbsenceDTO;
import com.rh.gestionrh.model.Absence;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.AbsenceRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AbsenceService {
    private final AbsenceRepository absenceRepository;
    private final UserRepository userRepository;

    private AbsenceDTO toDTO(Absence entity) {
        AbsenceDTO dto = new AbsenceDTO();
        dto.setId(entity.getId());
        dto.setEmployeId(entity.getEmploye().getId());
        dto.setEmployeNom(entity.getEmploye().getNom());
        dto.setEmployePrenom(entity.getEmploye().getPrenom());
        dto.setDate(entity.getDate());
        dto.setMotif(entity.getMotif());
        dto.setJustifiee(entity.isJustifiee());
        dto.setImpactPaie(entity.isImpactPaie());
        return dto;
    }

    private Absence toEntity(AbsenceDTO dto) {
        Absence entity = new Absence();
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        entity.setEmploye(employe);
        entity.setDate(dto.getDate());
        entity.setMotif(dto.getMotif());
        entity.setJustifiee(dto.getJustifiee() != null ? dto.getJustifiee() : false);
        entity.setImpactPaie(dto.getImpactPaie() != null ? dto.getImpactPaie() : false);
        return entity;
    }

    @Transactional
    public AbsenceDTO create(AbsenceDTO dto) {
        Absence entity = toEntity(dto);
        Absence saved = absenceRepository.save(entity);
        return toDTO(saved);
    }

    public List<AbsenceDTO> findAll() {
        return absenceRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<AbsenceDTO> findByEmploye(Long employeId) {
        return absenceRepository.findByEmployeId(employeId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<AbsenceDTO> findByEmployeAndDateBetween(Long employeId, LocalDate debut, LocalDate fin) {
        return absenceRepository.findByEmployeIdAndDateBetween(employeId, debut, fin).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public AbsenceDTO findById(Long id) {
        Absence entity = absenceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Absence non trouvée"));
        return toDTO(entity);
    }

    @Transactional
    public AbsenceDTO update(Long id, AbsenceDTO dto) {
        Absence existing = absenceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Absence non trouvée"));
        
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        existing.setEmploye(employe);
        existing.setDate(dto.getDate());
        existing.setMotif(dto.getMotif());
        existing.setJustifiee(dto.getJustifiee() != null ? dto.getJustifiee() : false);
        existing.setImpactPaie(dto.getImpactPaie() != null ? dto.getImpactPaie() : false);
        
        Absence updated = absenceRepository.save(existing);
        return toDTO(updated);
    }

    @Transactional
    public void delete(Long id) {
        absenceRepository.deleteById(id);
    }

    public long countNonJustifiees(Long employeId, LocalDate debut, LocalDate fin) {
        return absenceRepository.countByEmployeIdAndJustifieeFalseAndDateBetween(employeId, debut, fin);
    }
}