package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.UserCreateDTO;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.model.TypeConge;
import com.rh.gestionrh.model.Groupe;
import com.rh.gestionrh.enums.RoleName;
import com.rh.gestionrh.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TypeCongeRepository typeCongeRepository;
    private final SoldeCongeService soldeCongeService;

    // Repositories pour les dépendances
    private final DocumentRepository documentRepository;
    private final NoteFraisRepository noteFraisRepository;
    private final DemandeCongeRepository demandeCongeRepository;
    private final AbsenceRepository absenceRepository;
    private final RetardRepository retardRepository;
    private final MessageRepository messageRepository;
    private final NotificationRepository notificationRepository;
    private final DepartRepository departRepository;
    private final DemandeMutationRepository demandeMutationRepository;
    private final ContratRepository contratRepository;
    private final FichePaieRepository fichePaieRepository;
    private final SoldeCongeRepository soldeCongeRepository;
    private final GroupeRepository groupeRepository;

    // ===================== CRUD =====================

    @Transactional
    public User createUser(UserCreateDTO dto) {
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Un utilisateur avec cet email existe déjà");
        }

        User user = new User();
        user.setNom(dto.getNom());
        user.setPrenom(dto.getPrenom());
        user.setEmail(dto.getEmail());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setTelephone(dto.getTelephone());
        user.setAdresse(dto.getAdresse());
        user.setCni(dto.getCni());
        user.setPoste(dto.getPoste());
        user.setService(dto.getService());
        user.setDateEmbauche(dto.getDateEmbauche());
        user.setRole(RoleName.valueOf(dto.getRole()));

        if (dto.getManagerId() != null && dto.getManagerId() > 0) {
            User manager = userRepository.findById(dto.getManagerId())
                    .orElseThrow(() -> new RuntimeException("Manager non trouvé avec l'id " + dto.getManagerId()));
            user.setManager(manager);
        }

        User saved = userRepository.save(user);

        // Initialisation du solde de congés payés
        BigDecimal soldeInitial = dto.getSoldeCongeActuel() != null
                ? dto.getSoldeCongeActuel()
                : new BigDecimal(20);

        TypeConge congePaye = typeCongeRepository.findByNom("Congés payés")
                .orElseThrow(() -> new RuntimeException("Type de congé 'Congés payés' non trouvé dans la base"));

        int annee = LocalDate.now().getYear();
        soldeCongeService.initialiserSoldeAnnuel(saved.getId(), congePaye.getId(), annee, soldeInitial);

        saved.setSoldeCongeActuel(soldeInitial);
        userRepository.save(saved);

        log.info("✅ Utilisateur créé : {} {} (email: {})", saved.getPrenom(), saved.getNom(), saved.getEmail());
        return saved;
    }

    /**
     * Met à jour l'utilisateur en ne modifiant que les champs non-nuls.
     * Permet une mise à jour partielle (ex: modifier seulement le nom, l'email, le rôle).
     * Vérifie l'unicité de l'email en cas de modification.
     */
    @Transactional
    public User updateUser(User user) {
        log.info("🔄 Mise à jour de l'utilisateur ID : {}", user.getId());

        User existing = userRepository.findById(user.getId())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id " + user.getId()));

        // Mise à jour du nom
        if (user.getNom() != null) {
            log.debug("📝 Mise à jour nom : {} -> {}", existing.getNom(), user.getNom());
            existing.setNom(user.getNom());
        }

        // Mise à jour du prénom
        if (user.getPrenom() != null) {
            log.debug("📝 Mise à jour prénom : {} -> {}", existing.getPrenom(), user.getPrenom());
            existing.setPrenom(user.getPrenom());
        }

        // Mise à jour de l'email avec vérification d'unicité
        if (user.getEmail() != null) {
            if (!user.getEmail().equals(existing.getEmail()) && userRepository.existsByEmail(user.getEmail())) {
                throw new RuntimeException("Cet email est déjà utilisé par un autre utilisateur");
            }
            log.info("📧 Modification email : {} -> {}", existing.getEmail(), user.getEmail());
            existing.setEmail(user.getEmail());
        }

        if (user.getTelephone() != null) existing.setTelephone(user.getTelephone());
        if (user.getAdresse() != null) existing.setAdresse(user.getAdresse());
        if (user.getCni() != null) existing.setCni(user.getCni());
        if (user.getPoste() != null) existing.setPoste(user.getPoste());
        if (user.getService() != null) existing.setService(user.getService());
        if (user.getDateEmbauche() != null) existing.setDateEmbauche(user.getDateEmbauche());
        if (user.getManager() != null) existing.setManager(user.getManager());
        if (user.getPhotoUrl() != null) {
            log.info("📸 Mise à jour photoUrl : {}", user.getPhotoUrl());
            existing.setPhotoUrl(user.getPhotoUrl());
        }
        // ✅ Modification du rôle
        if (user.getRole() != null) {
            log.info("🔑 Mise à jour rôle : {} -> {}", existing.getRole(), user.getRole());
            existing.setRole(user.getRole());
        }

        // Ne pas modifier le mot de passe via cette méthode (endpoint dédié /auth/change-password)
        // Ne pas modifier le solde initial via cette méthode

        try {
            User updated = userRepository.save(existing);
            log.info("✅ Mise à jour réussie pour l'utilisateur ID : {}", updated.getId());
            return updated;
        } catch (Exception e) {
            log.error("❌ Erreur lors de la sauvegarde : {}", e.getMessage(), e);
            throw new RuntimeException("Erreur lors de la mise à jour du profil", e);
        }
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id " + id));

        log.info("🗑️ Suppression de l'utilisateur : {} {} (ID: {})", user.getPrenom(), user.getNom(), id);

        // Nettoyer les groupes (manager)
        List<Groupe> groupesManager = groupeRepository.findByManagerId(id);
        for (Groupe g : groupesManager) {
            g.setManager(null);
            groupeRepository.save(g);
        }

        // Nettoyer les groupes (membre)
        List<Groupe> groupesMembre = groupeRepository.findByMembresId(id);
        for (Groupe g : groupesMembre) {
            g.getMembres().removeIf(m -> m.getId().equals(id));
            groupeRepository.save(g);
        }

        // Supprimer les dépendances
        documentRepository.deleteByAuteurId(id);
        noteFraisRepository.deleteByEmployeId(id);
        demandeCongeRepository.deleteByEmployeId(id);
        absenceRepository.deleteByEmployeId(id);
        retardRepository.deleteByEmployeId(id);
        messageRepository.deleteByExpediteurId(id);
        messageRepository.deleteByDestinataireId(id);
        notificationRepository.deleteByUserId(id);
        departRepository.deleteByEmployeId(id);
        demandeMutationRepository.deleteByEmployeId(id);
        contratRepository.deleteByEmployeId(id);
        fichePaieRepository.deleteByEmployeId(id);
        soldeCongeRepository.deleteByEmployeId(id);

        userRepository.deleteById(id);
        log.info("✅ Utilisateur supprimé avec succès");
    }

    // ===================== READ =====================

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public List<User> findByRole(RoleName role) {
        return userRepository.findByRole(role);
    }

    public List<User> findByManager(User manager) {
        return userRepository.findByManager(manager);
    }

    public List<User> findByGroupeId(Long groupeId) {
        return userRepository.findByGroupeId(groupeId);
    }

    // ===================== GROUPES =====================

    /**
     * Récupère tous les employés (membres) des groupes gérés par un manager.
     * Utilisé pour que le manager puisse voir son équipe complète,
     * y compris les employés qui ne sont pas ses subordonnés directs.
     */
    public List<User> getEmployesByManagerGroups(Long managerId) {
        List<Groupe> groupes = groupeRepository.findByManagerId(managerId);
        return groupes.stream()
                .flatMap(g -> g.getMembres().stream())
                .distinct()
                .collect(Collectors.toList());
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }
}