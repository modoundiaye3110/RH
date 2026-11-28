package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.DashboardAdminDTO;
import com.rh.gestionrh.dto.DemandeCongeDTO;
import com.rh.gestionrh.dto.DashboardManagerDTO;
import com.rh.gestionrh.dto.DashboardRHDTO;
import com.rh.gestionrh.enums.StatutDemande;
import com.rh.gestionrh.enums.StatutNoteFrais;
import com.rh.gestionrh.model.DemandeConge;
import com.rh.gestionrh.model.JourFerie;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StatistiquesService {
    private final UserRepository userRepository;
    private final DemandeCongeRepository congeRepository;
    private final NoteFraisRepository noteRepository;
    private final JourFerieRepository jourFerieRepository;
    private final SoldeCongeRepository soldeCongeRepository;

    public DashboardAdminDTO getDashboardAdmin() {
        long effectif = userRepository.count();
        long congesEnAttente = congeRepository.findByStatut(StatutDemande.EN_ATTENTE).size();
        long notesARembourser = noteRepository.findByStatut(StatutNoteFrais.VALIDE_MANAGER).size();
        JourFerie prochainFerie = jourFerieRepository.findFirstByDateAfterOrderByDateAsc(LocalDate.now()).orElse(null);
        
        List<DemandeCongeDTO> dernieresDemandes = congeRepository.findAll().stream()
            .sorted((a,b) -> b.getId().compareTo(a.getId()))
            .limit(5)
            .map(d -> {
                DemandeCongeDTO dto = new DemandeCongeDTO();
                dto.setId(d.getId());
                dto.setUserId(d.getEmploye().getId());
                dto.setEmployeNom(d.getEmploye().getNom());
                dto.setEmployePrenom(d.getEmploye().getPrenom());
                dto.setTypeCongeId(d.getTypeConge().getId());
                dto.setTypeCongeNom(d.getTypeConge().getNom());
                dto.setDateDebut(d.getDateDebut());
                dto.setDateFin(d.getDateFin());
                dto.setNbJours(d.getNbJours());
                dto.setMotif(d.getMotif());
                dto.setStatut(d.getStatut().toString());
                return dto;
            })
            .collect(Collectors.toList());
        
        return new DashboardAdminDTO(effectif, congesEnAttente, notesARembourser, prochainFerie, dernieresDemandes);
    }

    // Méthode pour le dashboard RH (à adapter selon vos besoins)
    public DashboardRHDTO getDashboardRH() {
        long effectif = userRepository.count();
        long congesEnAttente = congeRepository.findByStatut(StatutDemande.VALIDE_MANAGER).size();
        long notesARembourser = noteRepository.findByStatut(StatutNoteFrais.VALIDE_MANAGER).size();
        long totalCongesPris = congeRepository.findAll().stream()
                .filter(c -> c.getStatut() == StatutDemande.VALIDE)
                .mapToLong(DemandeConge::getNbJours).sum();
        long demandesATraiter = congesEnAttente + notesARembourser;
        return new DashboardRHDTO(effectif, congesEnAttente, notesARembourser, totalCongesPris, demandesATraiter);
    }

    // Méthode pour le dashboard Manager (simplifiée pour éviter les erreurs)
    public DashboardManagerDTO getDashboardManager(Long managerId) {
        // Retourne un DTO vide ou avec des valeurs par défaut
        return new DashboardManagerDTO(0, 0, 0, 0, 0);
    }
}