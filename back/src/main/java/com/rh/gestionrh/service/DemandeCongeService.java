package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.DemandeCongeCreateDTO;
import com.rh.gestionrh.model.DemandeConge;
import com.rh.gestionrh.model.SoldeConge;
import com.rh.gestionrh.model.TypeConge;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.enums.StatutDemande;
import com.rh.gestionrh.enums.RoleName;
import com.rh.gestionrh.repository.DemandeCongeRepository;
import com.rh.gestionrh.repository.SoldeCongeRepository;
import com.rh.gestionrh.repository.TypeCongeRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DemandeCongeService {
    private final DemandeCongeRepository congeRepository;
    private final UserRepository userRepository;
    private final TypeCongeRepository typeCongeRepository;
    private final NotificationService notificationService;
    private final SoldeCongeService soldeCongeService;
    private final UserService userService;
    private final SoldeCongeRepository soldeCongeRepository; // 🔥 Ajout pour vérifier l'existence du solde

    @Transactional
    public DemandeConge creerDemande(DemandeCongeCreateDTO dto) {
        TypeConge type = typeCongeRepository.findById(dto.getTypeCongeId())
                .orElseThrow(() -> new RuntimeException("Type de congé non trouvé"));
        User employe = getCurrentUser();

        DemandeConge demande = new DemandeConge();
        demande.setEmploye(employe);
        demande.setTypeConge(type);
        demande.setDateDebut(dto.getDateDebut());
        demande.setDateFin(dto.getDateFin());
        demande.setMotif(dto.getMotif());
        demande.setNbJours(calculerJours(dto.getDateDebut(), dto.getDateFin()));

        if (employe.getRole() == RoleName.MANAGER) {
            demande.setStatut(StatutDemande.VALIDE_MANAGER);
            log.info("✅ Manager {} demande en attente validation RH", employe.getEmail());
        } else {
            demande.setStatut(StatutDemande.EN_ATTENTE);
        }

        return congeRepository.save(demande);
    }

    @Transactional
    public DemandeConge creerDemande(DemandeConge demande) {
        User employe = getCurrentUser();
        demande.setEmploye(employe);
        demande.setNbJours(calculerJours(demande.getDateDebut(), demande.getDateFin()));
        if (employe.getRole() == RoleName.MANAGER) {
            demande.setStatut(StatutDemande.VALIDE_MANAGER);
        } else {
            demande.setStatut(StatutDemande.EN_ATTENTE);
        }
        return congeRepository.save(demande);
    }

    @Transactional
    public DemandeConge validerParManager(Long demandeId, String commentaire) {
        log.info("🔄 Validation manager pour la demande ID : {}", demandeId);
        DemandeConge demande = congeRepository.findById(demandeId)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée"));
        if (demande.getStatut() != StatutDemande.EN_ATTENTE) {
            throw new IllegalStateException("Demande déjà traitée");
        }
        User manager = getCurrentUser();
        User employe = demande.getEmploye();

        boolean isDirect = employe.getManager() != null && employe.getManager().equals(manager);
        boolean isInGroup = userService.getEmployesByManagerGroups(manager.getId()).stream()
                .anyMatch(u -> u.getId().equals(employe.getId()));

        if (!isDirect && !isInGroup) {
            throw new SecurityException("Vous n'êtes pas le manager de cet employé");
        }

        demande.setStatut(StatutDemande.VALIDE_MANAGER);
        demande.setCommentaireValidation(commentaire);
        demande.setDateValidationManager(LocalDate.now());

        notificationService.creerNotification(employe.getId(),
                "Demande de congé validée par manager",
                "Votre demande du " + demande.getDateDebut() + " a été validée par votre manager.",
                "CONGE");
        log.info("✅ Demande ID {} validée par manager", demandeId);
        return congeRepository.save(demande);
    }

    @Transactional
    public DemandeConge validerParRH(Long demandeId, String commentaire) {
        log.info("🔄 Validation RH de la demande ID : {}", demandeId);

        DemandeConge demande = congeRepository.findById(demandeId)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée"));

        if (demande.getStatut() != StatutDemande.EN_ATTENTE && demande.getStatut() != StatutDemande.VALIDE_MANAGER) {
            log.warn("Statut invalide pour validation RH : {}", demande.getStatut());
            throw new IllegalStateException("Statut invalide pour validation RH (doit être EN_ATTENTE ou VALIDE_MANAGER)");
        }

        TypeConge type = demande.getTypeConge();
        if (type == null) {
            log.error("❌ Type de congé null pour la demande ID : {}", demandeId);
            throw new RuntimeException("Le type de congé est manquant pour cette demande");
        }

        Long typeCongeId = type.getId();
        Long employeId = demande.getEmploye().getId();
        int annee = LocalDate.now().getYear();

        int nbJours = demande.getNbJours();
        if (nbJours <= 0) {
            nbJours = calculerJours(demande.getDateDebut(), demande.getDateFin());
            demande.setNbJours(nbJours);
            log.info("📆 nbJours recalculé : {}", nbJours);
        }

        log.info("📊 Employé ID {}, Type {}, Jours {}", employeId, typeCongeId, nbJours);

        // 🔥 Vérifier si le solde existe pour l'employé, le type et l'année
        boolean soldeExiste = soldeCongeRepository
                .findByEmployeIdAndTypeCongeIdAndAnnee(employeId, typeCongeId, annee)
                .isPresent();

        if (!soldeExiste) {
            // Initialiser le solde avec le solde actuel de l'employé (ou 25 par défaut)
            User employe = userRepository.findById(employeId)
                    .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
            BigDecimal soldeInitial = employe.getSoldeCongeActuel() != null
                    ? employe.getSoldeCongeActuel()
                    : BigDecimal.valueOf(25);
            soldeCongeService.initialiserSoldeAnnuel(employeId, typeCongeId, annee, soldeInitial);
            log.info("✅ Solde initialisé pour employé {} type {} année {} avec {} jours",
                    employeId, typeCongeId, annee, soldeInitial);
        }

        // Déduire le solde
        try {
            soldeCongeService.deduireSolde(employeId, typeCongeId, nbJours, annee);
            log.info("✅ Solde déduit avec succès");
        } catch (Exception e) {
            log.error("❌ Échec de la déduction du solde : {}", e.getMessage(), e);
            throw new RuntimeException("Impossible de déduire le solde : " + e.getMessage(), e);
        }

        demande.setStatut(StatutDemande.VALIDE);
        demande.setCommentaireValidation(commentaire);
        demande.setDateValidationRH(LocalDate.now());

        notificationService.creerNotification(employeId,
                "Demande de congé approuvée",
                "Votre demande a été approuvée par les RH.",
                "CONGE");

        log.info("✅ Demande ID {} validée par RH", demandeId);
        return congeRepository.save(demande);
    }

    @Transactional
    public DemandeConge refuser(Long demandeId, String commentaire) {
        log.info("🔄 Refus de la demande ID : {}", demandeId);
        DemandeConge demande = congeRepository.findById(demandeId)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée"));
        if (demande.getStatut() == StatutDemande.VALIDE) {
            throw new IllegalStateException("Demande déjà validée, impossible de refuser");
        }
        demande.setStatut(StatutDemande.REFUSE);
        demande.setCommentaireValidation(commentaire);
        notificationService.creerNotification(demande.getEmploye().getId(),
                "Demande de congé refusée",
                commentaire,
                "CONGE");
        log.info("✅ Demande ID {} refusée", demandeId);
        return congeRepository.save(demande);
    }

    public List<DemandeConge> getDemandesByCurrentUser() {
        User currentUser = getCurrentUser();
        return congeRepository.findByEmployeId(currentUser.getId());
    }

    public List<DemandeConge> getDemandesPourManager() {
        User manager = getCurrentUser();
        Long managerId = manager.getId();
        List<User> subordonnes = userRepository.findByManager(manager);
        List<User> membresGroupes = userService.getEmployesByManagerGroups(managerId);

        List<Long> userIds = new ArrayList<>();
        userIds.addAll(subordonnes.stream().map(User::getId).collect(Collectors.toList()));
        userIds.addAll(membresGroupes.stream().map(User::getId).collect(Collectors.toList()));
        userIds = userIds.stream().distinct().collect(Collectors.toList());

        if (userIds.isEmpty()) {
            return new ArrayList<>();
        }
        return congeRepository.findByEmployeIdIn(userIds);
    }

    public List<DemandeConge> getDemandesPourRH() {
        List<DemandeConge> result = new ArrayList<>();
        result.addAll(congeRepository.findByStatut(StatutDemande.VALIDE_MANAGER));
        result.addAll(congeRepository.findByStatut(StatutDemande.EN_ATTENTE));
        return result;
    }

    public List<DemandeConge> getAllConges() {
        return congeRepository.findAll();
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }

    private int calculerJours(LocalDate debut, LocalDate fin) {
        return (int) (fin.toEpochDay() - debut.toEpochDay() + 1);
    }
}