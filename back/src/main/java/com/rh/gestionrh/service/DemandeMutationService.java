package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.DemandeMutationCreateDTO;
import com.rh.gestionrh.enums.StatutDemande;
import com.rh.gestionrh.enums.TypeMutation;
import com.rh.gestionrh.model.DemandeMutation;
import com.rh.gestionrh.model.Salaire;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.DemandeMutationRepository;
import com.rh.gestionrh.repository.SalaireRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DemandeMutationService {
    private final DemandeMutationRepository mutationRepository;
    private final UserRepository userRepository;
    private final SalaireRepository salaireRepository;

    public List<DemandeMutation> findAll() {
        return mutationRepository.findAll();
    }

    public List<DemandeMutation> getDemandesInitieesParCurrentUser() {
        User currentUser = getCurrentUser();
        return mutationRepository.findByInitiateurId(currentUser.getId());
    }

    @Transactional
    public DemandeMutation creerDemande(DemandeMutationCreateDTO dto) {
        User initiateur = getCurrentUser();
        User employeConcerne = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé concerné non trouvé"));

        // Vérification : l'employé concerné ne doit pas être ADMIN ou RH
        String roleConcerne = employeConcerne.getRole().name();
        if (roleConcerne.equals("ADMIN") || roleConcerne.equals("RH")) {
            throw new SecurityException("Impossible de faire une demande pour un administrateur ou un RH");
        }

        // Règles par rôle de l'initiateur
        String roleInitiateur = initiateur.getRole().name();
        if (roleInitiateur.equals("EMPLOYE")) {
            if (!initiateur.getId().equals(employeConcerne.getId())) {
                throw new SecurityException("Un employé ne peut faire une demande que pour lui-même");
            }
        } else if (roleInitiateur.equals("MANAGER")) {
            // Manager : peut demander pour tout sauf admin/RH (déjà vérifié) - autorisé
        } else if (roleInitiateur.equals("ADMIN") || roleInitiateur.equals("RH")) {
            if (initiateur.getId().equals(employeConcerne.getId())) {
                throw new SecurityException("Un admin ou RH ne peut pas faire une demande pour lui-même");
            }
        }

        DemandeMutation demande = new DemandeMutation();
        demande.setEmploye(employeConcerne);
        demande.setInitiateur(initiateur);
        demande.setType(TypeMutation.valueOf(dto.getType()));
        demande.setNouveauPoste(dto.getNouveauPoste());
        demande.setNouveauService(dto.getNouveauService());
        demande.setNouveauSalaire(dto.getNouveauSalaire());
        demande.setMotif(dto.getMotif());
        demande.setStatut(StatutDemande.EN_ATTENTE);
        demande.setDateDemande(dto.getDateDemande() != null ? dto.getDateDemande() : LocalDate.now());
        return mutationRepository.save(demande);
    }

    @Transactional
    public DemandeMutation validerParRH(Long demandeId, String commentaire) {
        DemandeMutation demande = mutationRepository.findById(demandeId)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée"));
        if (demande.getDateValidationRH() != null) {
            throw new IllegalStateException("Demande déjà validée par un RH");
        }
        User rh = getCurrentUser();
        demande.setDateValidationRH(LocalDateTime.now());
        demande.setRhValidateurId(rh.getId());
        demande.setCommentaireValidation(commentaire);

        if (demande.getDateValidationAdmin() != null) {
            demande.setStatut(StatutDemande.VALIDE);
            appliquerChangements(demande);
        } else {
            demande.setStatut(StatutDemande.EN_ATTENTE);
        }
        return mutationRepository.save(demande);
    }

    @Transactional
    public DemandeMutation validerParAdmin(Long demandeId, String commentaire) {
        DemandeMutation demande = mutationRepository.findById(demandeId)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée"));
        if (demande.getDateValidationAdmin() != null) {
            throw new IllegalStateException("Demande déjà validée par un admin");
        }
        User admin = getCurrentUser();
        demande.setDateValidationAdmin(LocalDateTime.now());
        demande.setAdminValidateurId(admin.getId());
        demande.setCommentaireValidation(commentaire);

        if (demande.getDateValidationRH() != null) {
            demande.setStatut(StatutDemande.VALIDE);
            appliquerChangements(demande);
        } else {
            demande.setStatut(StatutDemande.EN_ATTENTE);
        }
        return mutationRepository.save(demande);
    }

    @Transactional
    public DemandeMutation refuser(Long demandeId, String commentaire) {
        DemandeMutation demande = mutationRepository.findById(demandeId)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée"));
        if (demande.getStatut() == StatutDemande.VALIDE) {
            throw new IllegalStateException("Demande déjà validée");
        }
        demande.setStatut(StatutDemande.REFUSE);
        demande.setCommentaireValidation(commentaire);
        return mutationRepository.save(demande);
    }

    private void appliquerChangements(DemandeMutation demande) {
        User employe = demande.getEmploye();
        if (demande.getNouveauPoste() != null) employe.setPoste(demande.getNouveauPoste());
        if (demande.getNouveauService() != null) employe.setService(demande.getNouveauService());
        if (demande.getNouveauSalaire() != null) {
            Salaire salaire = new Salaire();
            salaire.setEmploye(employe);
            salaire.setMontant(demande.getNouveauSalaire());
            salaire.setDateDebut(LocalDate.now());
            salaireRepository.save(salaire);
        }
        userRepository.save(employe);
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }
}