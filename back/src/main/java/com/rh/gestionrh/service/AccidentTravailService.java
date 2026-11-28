package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.AccidentTravailDTO;
import com.rh.gestionrh.model.AccidentTravail;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.enums.GraviteAccident;
import com.rh.gestionrh.repository.AccidentTravailRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AccidentTravailService {
    private final AccidentTravailRepository accidentRepository;
    private final UserRepository userRepository;

    // Conversion Entité → DTO
    private AccidentTravailDTO toDTO(AccidentTravail entity) {
        AccidentTravailDTO dto = new AccidentTravailDTO();
        dto.setId(entity.getId());
        if (entity.getEmploye() != null) {
            dto.setEmployeId(entity.getEmploye().getId());
            dto.setEmployeNom(entity.getEmploye().getNom());
            dto.setEmployePrenom(entity.getEmploye().getPrenom());
        }
        dto.setDate(entity.getDate());
        dto.setDescription(entity.getDescription());
        dto.setLieu(entity.getLieu());
        dto.setGravite(entity.getGravite() != null ? entity.getGravite().name() : null);
        return dto;
    }

    // Conversion DTO → Entité
    private AccidentTravail toEntity(AccidentTravailDTO dto) {
        log.info("🔄 Conversion DTO → Entité : {}", dto);

        if (dto.getEmployeId() == null) {
            throw new IllegalArgumentException("❌ L'ID de l'employé est null");
        }
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new IllegalArgumentException("❌ Employé non trouvé : " + dto.getEmployeId()));
        log.info("✅ Employé trouvé : {} {}", employe.getPrenom(), employe.getNom());

        if (dto.getGravite() == null || dto.getGravite().isEmpty()) {
            throw new IllegalArgumentException("❌ La gravité est null ou vide");
        }
        GraviteAccident gravite;
        try {
            gravite = GraviteAccident.valueOf(dto.getGravite().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("❌ Gravité invalide : '" + dto.getGravite() +
                    "'. Doit être MINEUR, GRAVE ou CRITIQUE");
        }
        log.info("✅ Gravité convertie : {}", gravite);

        AccidentTravail entity = new AccidentTravail();
        entity.setEmploye(employe);
        entity.setDate(dto.getDate());
        entity.setDescription(dto.getDescription());
        entity.setLieu(dto.getLieu());
        entity.setGravite(gravite);
        return entity;
    }

    // Création
    @Transactional
    public AccidentTravailDTO create(AccidentTravailDTO dto) {
        log.info("📝 Création d'un nouvel accident");
        try {
            AccidentTravail entity = toEntity(dto);
            AccidentTravail saved = accidentRepository.save(entity);
            log.info("✅ Accident sauvegardé avec ID : {}", saved.getId());
            return toDTO(saved);
        } catch (Exception e) {
            log.error("❌ Erreur lors de la création : {}", e.getMessage(), e);
            throw new RuntimeException("Erreur lors de la création de l'accident: " + e.getMessage(), e);
        }
    }

    // Liste de tous les accidents
    public List<AccidentTravailDTO> findAll() {
        return accidentRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // Accidents par employé
    public List<AccidentTravailDTO> findByEmploye(Long employeId) {
        return accidentRepository.findByEmployeId(employeId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // Accidents par ID
    public AccidentTravailDTO findById(Long id) {
        AccidentTravail entity = accidentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Accident non trouvé avec l'ID " + id));
        return toDTO(entity);
    }

    // Mise à jour
    @Transactional
    public AccidentTravailDTO update(Long id, AccidentTravailDTO dto) {
        log.info("📝 Mise à jour de l'accident ID : {}", id);
        AccidentTravail existing = accidentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Accident non trouvé avec l'ID " + id));

        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new IllegalArgumentException("Employé non trouvé avec l'ID " + dto.getEmployeId()));
        existing.setEmploye(employe);
        existing.setDate(dto.getDate());
        existing.setDescription(dto.getDescription());
        existing.setLieu(dto.getLieu());
        existing.setGravite(GraviteAccident.valueOf(dto.getGravite().toUpperCase()));

        AccidentTravail updated = accidentRepository.save(existing);
        log.info("✅ Accident mis à jour ID : {}", updated.getId());
        return toDTO(updated);
    }

    // Suppression
    @Transactional
    public void delete(Long id) {
        log.info("🗑️ Suppression de l'accident ID : {}", id);
        if (!accidentRepository.existsById(id)) {
            throw new IllegalArgumentException("Accident non trouvé avec l'ID " + id);
        }
        accidentRepository.deleteById(id);
        log.info("✅ Accident supprimé ID : {}", id);
    }

    // Compter par gravité (optionnel)
    public long countByGravite(GraviteAccident gravite) {
        return accidentRepository.countByGravite(gravite);
    }
}