package com.rh.gestionrh.service;

import com.rh.gestionrh.model.Groupe;
import com.rh.gestionrh.repository.GroupeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class GroupeService {

    private final GroupeRepository groupeRepository;

    // ===================== READ =====================

    public List<Groupe> findAll() {
        return groupeRepository.findAll();
    }

    public Groupe findById(Long id) {
        return groupeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Groupe non trouvé avec l'id " + id));
    }

    // Récupérer les groupes d'un manager
    public List<Groupe> findByManagerId(Long managerId) {
        return groupeRepository.findByManagerId(managerId);
    }

    // Récupérer les groupes d'un employé
    public List<Groupe> findByMembreId(Long membreId) {
        return groupeRepository.findByMembresId(membreId);
    }

    // ===================== CREATE =====================

    @Transactional
    public Groupe create(Groupe groupe) {
        log.info("📝 Création du groupe : {}", groupe.getNom());
        return groupeRepository.save(groupe);
    }

    // ===================== UPDATE =====================

    @Transactional
    public Groupe update(Long id, Groupe groupe) {
        Groupe existing = findById(id);
        existing.setNom(groupe.getNom());
        existing.setManager(groupe.getManager());
        existing.setMembres(groupe.getMembres());
        log.info("🔄 Mise à jour du groupe ID : {}", id);
        return groupeRepository.save(existing);
    }

    // ===================== DELETE =====================

    @Transactional
    public void delete(Long id) {
        Groupe groupe = findById(id);
        log.info("🗑️ Suppression du groupe : {} (ID: {})", groupe.getNom(), id);
        if (groupe.getMembres() != null) {
            groupe.getMembres().clear();
        }
        groupe.setManager(null);
        groupeRepository.save(groupe);
        groupeRepository.delete(groupe);
        log.info("✅ Groupe {} supprimé avec succès", id);
    }
}