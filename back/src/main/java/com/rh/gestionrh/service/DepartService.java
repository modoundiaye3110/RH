package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.DepartCreateDTO;
import com.rh.gestionrh.enums.StatutDemande;
import com.rh.gestionrh.enums.TypeDepart;
import com.rh.gestionrh.model.Depart;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.DepartRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class DepartService {
    private final DepartRepository departRepository;
    private final UserRepository userRepository;

    public List<Depart> findAll() {
        return departRepository.findAll();
    }

    public Depart findById(Long id) {
        return departRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Départ non trouvé"));
    }

    @Transactional
    public Depart create(DepartCreateDTO dto) {
        User employe = userRepository.findById(dto.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        Depart depart = new Depart();
        depart.setEmploye(employe);
        depart.setType(TypeDepart.valueOf(dto.getType()));
        depart.setDatePreavis(dto.getDatePreavis());
        depart.setDateEffet(dto.getDateEffet());
        depart.setMotif(dto.getMotif());
        depart.setEntretienSortie(dto.getEntretienSortie());
        depart.setStatut(StatutDemande.EN_ATTENTE);
        log.info("Départ créé pour l'employé {}", employe.getId());
        return departRepository.save(depart);
    }

    @Transactional
    public Depart validerRH(Long id, String commentaire) {
        Depart depart = findById(id);
        User currentUser = getCurrentUser();

        if (depart.getRhValidateurId() != null) {
            throw new IllegalStateException("Le RH a déjà donné son avis");
        }

        depart.setRhValidateurId(currentUser.getId());
        depart.setDateValidationRH(LocalDateTime.now());
        depart.setCommentaireValidation(commentaire);
        
        // Si le statut n'est pas encore REFUSE, on met à jour le statut en conséquence
        if (depart.getStatut() != StatutDemande.REFUSE) {
            if (depart.getAdminValidateurId() != null) {
                depart.setStatut(StatutDemande.VALIDE);
                log.info("Départ {} validé définitivement (RH + Admin)", id);
            } else {
                depart.setStatut(StatutDemande.VALIDE_RH);
                log.info("Départ {} validé par RH", id);
            }
        } else {
            // Si déjà REFUSE, on garde le statut, on enregistre juste l'avis
            log.info("Départ {} déjà refusé, avis RH enregistré sans changement de statut", id);
        }

        return departRepository.save(depart);
    }

    @Transactional
    public Depart validerAdmin(Long id, String commentaire) {
        Depart depart = findById(id);
        User currentUser = getCurrentUser();

        if (depart.getAdminValidateurId() != null) {
            throw new IllegalStateException("L'Admin a déjà donné son avis");
        }

        depart.setAdminValidateurId(currentUser.getId());
        depart.setDateValidationAdmin(LocalDateTime.now());
        depart.setCommentaireValidation(commentaire);

        if (depart.getStatut() != StatutDemande.REFUSE) {
            if (depart.getRhValidateurId() != null) {
                depart.setStatut(StatutDemande.VALIDE);
                log.info("Départ {} validé définitivement (Admin + RH)", id);
            } else {
                depart.setStatut(StatutDemande.VALIDE_ADMIN);
                log.info("Départ {} validé par Admin", id);
            }
        } else {
            log.info("Départ {} déjà refusé, avis Admin enregistré sans changement de statut", id);
        }

        return departRepository.save(depart);
    }

    @Transactional
    public Depart refuser(Long id, String commentaire) {
        Depart depart = findById(id);
        User currentUser = getCurrentUser();

        // Vérifier si le rôle a déjà donné son avis (on ne peut pas refuser si on a déjà validé ou refusé)
        // Mais on ne bloque pas l'autre rôle.
        // Pour simplifier, on autorise le refus si le rôle n'a pas encore agi.
        // On ne vérifie pas le statut car le refus peut intervenir même si l'autre a déjà validé.
        // Cependant, on empêche un rôle de refuser deux fois.
        // On vérifie simplement si l'utilisateur courant a déjà un avis (pour son rôle).
        if (userHasAlreadyActed(depart, currentUser)) {
            throw new IllegalStateException("Vous avez déjà donné votre avis sur cette demande");
        }

        // Si c'est le RH qui refuse
        if (currentUser.getRole().name().equals("RH")) {
            if (depart.getRhValidateurId() != null) {
                throw new IllegalStateException("Le RH a déjà donné son avis");
            }
            depart.setRhValidateurId(currentUser.getId());
            depart.setDateValidationRH(LocalDateTime.now());
        } else if (currentUser.getRole().name().equals("ADMIN")) {
            if (depart.getAdminValidateurId() != null) {
                throw new IllegalStateException("L'Admin a déjà donné son avis");
            }
            depart.setAdminValidateurId(currentUser.getId());
            depart.setDateValidationAdmin(LocalDateTime.now());
        } else {
            throw new IllegalStateException("Rôle non autorisé");
        }

        depart.setRefuseurId(currentUser.getId());
        depart.setStatut(StatutDemande.REFUSE);
        depart.setCommentaireValidation(commentaire);
        log.info("Départ {} refusé par {}", id, currentUser.getEmail());

        return departRepository.save(depart);
    }

    private boolean userHasAlreadyActed(Depart depart, User user) {
        if (user.getRole().name().equals("RH")) {
            return depart.getRhValidateurId() != null;
        } else if (user.getRole().name().equals("ADMIN")) {
            return depart.getAdminValidateurId() != null;
        }
        return false;
    }

    @Transactional
    public void delete(Long id) {
        Depart depart = findById(id);
        departRepository.delete(depart);
    }

    public boolean isFinalise(Long id) {
        Depart depart = findById(id);
        return depart.getStatut() == StatutDemande.VALIDE || depart.getStatut() == StatutDemande.REFUSE;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }
}