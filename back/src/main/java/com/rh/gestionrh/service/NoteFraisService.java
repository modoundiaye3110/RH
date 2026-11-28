package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.NoteFraisCreateDTO;
import com.rh.gestionrh.model.CategorieFrais;
import com.rh.gestionrh.model.NoteFrais;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.enums.RoleName;
import com.rh.gestionrh.enums.StatutNoteFrais;
import com.rh.gestionrh.repository.CategorieFraisRepository;
import com.rh.gestionrh.repository.NoteFraisRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class NoteFraisService {
    private final NoteFraisRepository noteFraisRepository;
    private final UserRepository userRepository;
    private final CategorieFraisRepository categorieFraisRepository;
    private final NotificationService notificationService;
    private final UserService userService;

    @Transactional
    public NoteFrais soumettre(NoteFraisCreateDTO dto) {
        CategorieFrais categorie = categorieFraisRepository.findById(dto.getCategorieId())
                .orElseThrow(() -> new RuntimeException("Catégorie de frais non trouvée"));
        User employe = getCurrentUser();

        NoteFrais note = new NoteFrais();
        note.setEmploye(employe);
        note.setCategorie(categorie);
        note.setMontant(dto.getMontant());
        note.setMotif(dto.getMotif());
        note.setCreatedAt(LocalDateTime.now());

        // ✅ Statut en fonction du rôle
        if (employe.getRole() == RoleName.MANAGER) {
            note.setStatut(StatutNoteFrais.VALIDE_MANAGER);
            log.info("✅ Note de frais du manager {} directement en attente de remboursement RH", employe.getEmail());
        } else {
            note.setStatut(StatutNoteFrais.EN_ATTENTE);
        }

        return noteFraisRepository.save(note);
    }

    @Transactional
    public NoteFrais soumettre(NoteFrais note) {
        User employe = getCurrentUser();
        note.setEmploye(employe);
        note.setCreatedAt(LocalDateTime.now());
        if (employe.getRole() == RoleName.MANAGER) {
            note.setStatut(StatutNoteFrais.VALIDE_MANAGER);
        } else {
            note.setStatut(StatutNoteFrais.EN_ATTENTE);
        }
        return noteFraisRepository.save(note);
    }

    @Transactional
    public NoteFrais validerParManager(Long noteId, String commentaire) {
        log.info("🔄 Validation manager pour la note ID : {}", noteId);
        NoteFrais note = noteFraisRepository.findById(noteId)
                .orElseThrow(() -> new RuntimeException("Note non trouvée"));
        if (note.getStatut() != StatutNoteFrais.EN_ATTENTE) {
            throw new IllegalStateException("Note déjà traitée");
        }
        User manager = getCurrentUser();
        User employe = note.getEmploye();

        boolean isDirectSubordonne = employe.getManager() != null && employe.getManager().getId().equals(manager.getId());
        boolean isInManagedGroup = userService.getEmployesByManagerGroups(manager.getId()).stream()
                .anyMatch(u -> u.getId().equals(employe.getId()));

        if (!isDirectSubordonne && !isInManagedGroup) {
            throw new SecurityException("Vous n'êtes pas le manager de cet employé");
        }

        note.setStatut(StatutNoteFrais.VALIDE_MANAGER);
        note.setCommentaire(commentaire);

        notificationService.creerNotification(employe.getId(),
                "Note de frais validée par manager",
                "Votre note de frais a été validée par votre manager.",
                "FRAIS");
        log.info("✅ Note ID {} validée par manager", noteId);
        return noteFraisRepository.save(note);
    }

    @Transactional
    public NoteFrais rembourser(Long noteId) {
        log.info("🔄 Remboursement de la note ID : {}", noteId);
        NoteFrais note = noteFraisRepository.findById(noteId)
                .orElseThrow(() -> new RuntimeException("Note non trouvée"));

        // ✅ Le RH peut rembourser les notes en EN_ATTENTE (manager) ou VALIDE_MANAGER (employé validé par manager)
        if (note.getStatut() != StatutNoteFrais.EN_ATTENTE && note.getStatut() != StatutNoteFrais.VALIDE_MANAGER) {
            log.warn("Statut invalide pour remboursement : {}", note.getStatut());
            throw new IllegalStateException("Note non éligible au remboursement (statut doit être EN_ATTENTE ou VALIDE_MANAGER)");
        }

        note.setStatut(StatutNoteFrais.REMBOURSE);
        note.setDateRemboursement(LocalDate.now());
        note.setMontantRembourse(note.getMontant());

        notificationService.creerNotification(note.getEmploye().getId(),
                "Note de frais remboursée",
                "Votre note de frais a été remboursée.",
                "FRAIS");
        log.info("✅ Note ID {} remboursée", noteId);
        return noteFraisRepository.save(note);
    }

    @Transactional
    public NoteFrais refuser(Long noteId, String commentaire) {
        log.info("🔄 Refus de la note ID : {}", noteId);
        NoteFrais note = noteFraisRepository.findById(noteId)
                .orElseThrow(() -> new RuntimeException("Note non trouvée"));
        if (note.getStatut() == StatutNoteFrais.REMBOURSE) {
            throw new IllegalStateException("Note déjà remboursée, impossible de refuser");
        }
        note.setStatut(StatutNoteFrais.REFUSE);
        note.setCommentaire(commentaire);
        notificationService.creerNotification(note.getEmploye().getId(),
                "Note de frais refusée",
                commentaire,
                "FRAIS");
        log.info("✅ Note ID {} refusée", noteId);
        return noteFraisRepository.save(note);
    }

    public List<NoteFrais> getNotesByCurrentUser() {
        User employe = getCurrentUser();
        return noteFraisRepository.findByEmployeId(employe.getId());
    }

    public List<NoteFrais> getNotesPourManager() {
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

        return noteFraisRepository.findByEmployeIdIn(userIds);
    }

    public List<NoteFrais> getNotesPourRH() {
        List<NoteFrais> result = new ArrayList<>();
        result.addAll(noteFraisRepository.findByStatut(StatutNoteFrais.VALIDE_MANAGER));
        result.addAll(noteFraisRepository.findByStatut(StatutNoteFrais.EN_ATTENTE));
        return result;
    }

    public List<NoteFrais> findAll() {
        return noteFraisRepository.findAll();
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }
}