package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.MaladieDTO;
import com.rh.gestionrh.model.Maladie;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.MaladieRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MaladieService {
    private final MaladieRepository maladieRepository;
    private final UserRepository userRepository;

    private MaladieDTO toDTO(Maladie entity) {
        MaladieDTO dto = new MaladieDTO();
        dto.setId(entity.getId());
        dto.setEmployeId(entity.getEmploye().getId());
        dto.setEmployeNom(entity.getEmploye().getNom());
        dto.setEmployePrenom(entity.getEmploye().getPrenom());
        dto.setDateDebut(entity.getDateDebut());
        dto.setDateFin(entity.getDateFin());
        dto.setMotif(entity.getMotif());
        dto.setCommentaire(entity.getCommentaire());
        return dto;
    }

    private Maladie toEntity(MaladieDTO dto) {
        Maladie entity = new Maladie();
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        entity.setEmploye(employe);
        entity.setDateDebut(dto.getDateDebut());
        entity.setDateFin(dto.getDateFin());
        entity.setMotif(dto.getMotif());
        entity.setCommentaire(dto.getCommentaire());
        return entity;
    }

    @Transactional
    public MaladieDTO create(MaladieDTO dto) {
        Maladie entity = toEntity(dto);
        Maladie saved = maladieRepository.save(entity);
        return toDTO(saved);
    }

    public List<MaladieDTO> findAll() {
        return maladieRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<MaladieDTO> findByEmploye(Long employeId) {
        return maladieRepository.findByEmployeId(employeId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public MaladieDTO findById(Long id) {
        Maladie entity = maladieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Maladie non trouvée"));
        return toDTO(entity);
    }

    @Transactional
    public MaladieDTO update(Long id, MaladieDTO dto) {
        Maladie existing = maladieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Maladie non trouvée"));
        
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        existing.setEmploye(employe);
        existing.setDateDebut(dto.getDateDebut());
        existing.setDateFin(dto.getDateFin());
        existing.setMotif(dto.getMotif());
        existing.setCommentaire(dto.getCommentaire());
        
        Maladie updated = maladieRepository.save(existing);
        return toDTO(updated);
    }

    @Transactional
    public void delete(Long id) {
        maladieRepository.deleteById(id);
    }
}