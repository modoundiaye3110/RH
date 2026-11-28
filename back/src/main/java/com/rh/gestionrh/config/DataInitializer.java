package com.rh.gestionrh.config;

import com.rh.gestionrh.enums.*;
import com.rh.gestionrh.model.*;
import com.rh.gestionrh.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final TypeCongeRepository typeCongeRepository;
    private final CategorieFraisRepository categorieFraisRepository;
    // 🔥 Suppression de ParametreWorkflowRepository
    private final DemandeCongeRepository demandeCongeRepository;
    private final NoteFraisRepository noteFraisRepository;
    private final AbsenceRepository absenceRepository;
    private final RetardRepository retardRepository;
    private final FichePaieRepository fichePaieRepository;
    private final PrimeRepository primeRepository;
    private final DeductionRepository deductionRepository;
    private final DocumentRepository documentRepository;
    private final NotificationRepository notificationRepository;
    private final MessageRepository messageRepository;
    private final DepartRepository departRepository;
    private final DemandeMutationRepository demandeMutationRepository;
    private final GroupeRepository groupeRepository;
    private final OffreEmploiRepository offreEmploiRepository;
    private final CandidatRepository candidatRepository;
    private final ContratRepository contratRepository;
    private final SalaireRepository salaireRepository;
    private final SoldeCongeRepository soldeCongeRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {

        // 1. Types de congé
        TypeConge congePaye = typeCongeRepository.findByNom("Congés payés")
                .orElseGet(() -> typeCongeRepository.save(createTypeConge("Congés payés", true, "#4CAF50")));
        TypeConge congeSansSolde = typeCongeRepository.findByNom("Congés sans solde")
                .orElseGet(() -> typeCongeRepository.save(createTypeConge("Congés sans solde", false, "#FF9800")));
        TypeConge maladie = typeCongeRepository.findByNom("Maladie")
                .orElseGet(() -> typeCongeRepository.save(createTypeConge("Maladie", true, "#F44336")));
        typeCongeRepository.findByNom("Congé maternité/paternité")
                .orElseGet(() -> typeCongeRepository.save(createTypeConge("Congé maternité/paternité", false, "#9C27B0")));

        // 2. Catégories de frais
        CategorieFrais resto = categorieFraisRepository.findByNom("Restaurant")
                .orElseGet(() -> categorieFraisRepository.save(createCategorieFrais("Restaurant", new BigDecimal("20.00"), "Frais de repas")));
        CategorieFrais transport = categorieFraisRepository.findByNom("Transport")
                .orElseGet(() -> categorieFraisRepository.save(createCategorieFrais("Transport", new BigDecimal("50.00"), "Transport en commun, taxi, carburant")));
        categorieFraisRepository.findByNom("Hébergement")
                .orElseGet(() -> categorieFraisRepository.save(createCategorieFrais("Hébergement", new BigDecimal("150.00"), "Hôtel, nuitée")));
        categorieFraisRepository.findByNom("Fourniture de bureau")
                .orElseGet(() -> categorieFraisRepository.save(createCategorieFrais("Fourniture de bureau", new BigDecimal("100.00"), "Papeterie, cartouches")));

        // 🔥 3. PARAMÈTRES WORKFLOW SUPPRIMÉS

        // 4. Utilisateurs
        User admin = userRepository.findByEmail("admin@rh.com")
                .orElseGet(() -> userRepository.save(createUser("admin@rh.com", "admin123", "Admin", "Super", RoleName.ADMIN, null, LocalDate.of(2020, 1, 1))));
        User rh = userRepository.findByEmail("rh@rh.com")
                .orElseGet(() -> userRepository.save(createUser("rh@rh.com", "rh123", "RH", "Service", RoleName.RH, null, LocalDate.of(2021, 1, 1))));
        User manager = userRepository.findByEmail("manager@rh.com")
                .orElseGet(() -> userRepository.save(createUser("manager@rh.com", "manager123", "Manager", "John", RoleName.MANAGER, null, LocalDate.of(2019, 6, 15))));
        User emp1 = userRepository.findByEmail("employee1@rh.com")
                .orElseGet(() -> userRepository.save(createUser("employee1@rh.com", "emp123", "Dupont", "Jean", RoleName.EMPLOYE, manager, LocalDate.of(2022, 3, 10))));
        User emp2 = userRepository.findByEmail("employee2@rh.com")
                .orElseGet(() -> userRepository.save(createUser("employee2@rh.com", "emp123", "Martin", "Sophie", RoleName.EMPLOYE, manager, LocalDate.of(2023, 1, 20))));

        if (emp1.getManager() == null) { emp1.setManager(manager); userRepository.save(emp1); }
        if (emp2.getManager() == null) { emp2.setManager(manager); userRepository.save(emp2); }

        // 5. Groupe
        if (groupeRepository.count() == 0) {
            Groupe groupe = new Groupe();
            groupe.setNom("Équipe Commerciale");
            groupe.setManager(manager);
            groupe.setMembres(Arrays.asList(emp1, emp2));
            groupeRepository.save(groupe);
        }

        // 6. Demandes de congé
        if (demandeCongeRepository.count() == 0) {
            demandeCongeRepository.saveAll(Arrays.asList(
                    createDemandeConge(emp1, congePaye, LocalDate.of(2025, 7, 1), LocalDate.of(2025, 7, 5), 5, "Vacances été", StatutDemande.VALIDE, "Approuvé", LocalDate.of(2025, 6, 15), LocalDate.of(2025, 6, 20)),
                    createDemandeConge(emp2, congeSansSolde, LocalDate.of(2025, 8, 10), LocalDate.of(2025, 8, 12), 3, "Affaires personnelles", StatutDemande.VALIDE_MANAGER, "OK manager", LocalDate.of(2025, 8, 1), null),
                    createDemandeConge(emp1, maladie, LocalDate.of(2025, 9, 4), LocalDate.of(2025, 9, 6), 3, "Grippe", StatutDemande.EN_ATTENTE, null, null, null)
            ));
        }

        // 7. Notes de frais
        if (noteFraisRepository.count() == 0) {
            noteFraisRepository.saveAll(Arrays.asList(
                    createNoteFrais(emp1, resto, new BigDecimal("35.50"), LocalDate.of(2025, 6, 10), "Repas client", StatutNoteFrais.REMBOURSE, LocalDate.of(2025, 6, 11).atStartOfDay(), LocalDate.of(2025, 6, 20), new BigDecimal("35.50")),
                    createNoteFrais(emp2, transport, new BigDecimal("22.00"), LocalDate.of(2025, 6, 15), "Taxi aéroport", StatutNoteFrais.VALIDE_MANAGER, LocalDate.of(2025, 6, 16).atStartOfDay(), null, null),
                    createNoteFrais(emp1, resto, new BigDecimal("18.00"), LocalDate.of(2025, 6, 20), "Déjeuner", StatutNoteFrais.EN_ATTENTE, LocalDate.of(2025, 6, 21).atStartOfDay(), null, null)
            ));
        }

        // 8. Absences
        if (absenceRepository.count() == 0) {
            absenceRepository.saveAll(Arrays.asList(
                    createAbsence(emp1, LocalDate.of(2025, 5, 10), "Rendez-vous médical", false, true),
                    createAbsence(emp2, LocalDate.of(2025, 5, 15), "Problème personnel", true, false)
            ));
        }

        // 9. Retards
        if (retardRepository.count() == 0) {
            retardRepository.saveAll(Arrays.asList(
                    createRetard(emp1, LocalDate.of(2025, 6, 5), 15, false),
                    createRetard(emp2, LocalDate.of(2025, 6, 12), 30, true)
            ));
        }

        // 10. Salaires
        if (salaireRepository.count() == 0) {
            salaireRepository.saveAll(Arrays.asList(
                    createSalaire(emp1, new BigDecimal("2500.00"), LocalDate.of(2022, 3, 10)),
                    createSalaire(emp2, new BigDecimal("2300.00"), LocalDate.of(2023, 1, 20))
            ));
        }

        // 11. Fiches de paie
        if (fichePaieRepository.count() == 0) {
            fichePaieRepository.saveAll(Arrays.asList(
                    createFichePaie(emp1, 6, 2025, new BigDecimal("2500.00"), new BigDecimal("150.00"), new BigDecimal("50.00"), new BigDecimal("2600.00"), LocalDate.now()),
                    createFichePaie(emp2, 6, 2025, new BigDecimal("2300.00"), new BigDecimal("100.00"), new BigDecimal("30.00"), new BigDecimal("2370.00"), LocalDate.now())
            ));
        }

        // 12. Primes et déductions
        if (primeRepository.count() == 0) {
            primeRepository.save(createPrime(emp1, new BigDecimal("150.00"), "Prime de performance", LocalDate.of(2025, 6, 30)));
        }
        if (deductionRepository.count() == 0) {
            deductionRepository.save(createDeduction(emp1, new BigDecimal("50.00"), "Absence injustifiée", LocalDate.of(2025, 6, 5)));
        }

        // 13. Documents
        if (documentRepository.count() == 0) {
            documentRepository.save(createDocument("Contrat de travail emp1", "https://example.com/contrat_emp1.pdf", admin, TypeDocumentCible.EMPLOYE, emp1.getId(), LocalDate.now()));
        }

        // 14. Notifications
        if (notificationRepository.count() == 0) {
            notificationRepository.save(createNotification(emp1, "Bienvenue", "Votre compte a été créé", "SYSTEM", false, LocalDateTime.now()));
        }

        // 15. Messages
        if (messageRepository.count() == 0) {
            messageRepository.save(createMessage(manager, emp1, "Réunion demain 10h", null, null, "INFO", LocalDateTime.now()));
        }

        // 16. Départs
        if (departRepository.count() == 0) {
            departRepository.save(createDepart(emp2, TypeDepart.DEMISSION, LocalDate.of(2026, 1, 1), "Nouvelle opportunité", StatutDemande.EN_ATTENTE));
        }

        // 17. Demandes de mutation
        if (demandeMutationRepository.count() == 0) {
            demandeMutationRepository.save(createDemandeMutation(emp1, TypeMutation.PROMOTION, "Chef de projet", "Informatique", new BigDecimal("2800.00"), "Évolution de carrière", StatutDemande.VALIDE_MANAGER, null, LocalDate.now()));
        }

        // 18. Offres d'emploi et candidats
        if (offreEmploiRepository.count() == 0) {
            OffreEmploi offre = new OffreEmploi();
            offre.setTitre("Développeur Java Full Stack");
            offre.setDescription("Recherche profil expérimenté Spring Boot / React");
            offre.setService("Informatique");
            offre.setTypeContrat("CDI");
            offre.setDatePublication(LocalDate.now());
            offre.setStatut(StatutOffreEmploi.OUVERTE.name());
            offre = offreEmploiRepository.save(offre);

            Candidat candidat = new Candidat();
            candidat.setOffre(offre);
            candidat.setNom("Candidat");
            candidat.setPrenom("Test");
            candidat.setEmail("candidat@test.com");
            candidat.setTelephone("0612345678");
            candidat.setCvUrl("https://example.com/cv.pdf");
            candidat.setEtape(EtapeCandidature.ENTRETIEN);
            candidat.setDateCandidature(LocalDate.now());
            candidatRepository.save(candidat);
        }

        // 19. Contrats
        if (contratRepository.count() == 0) {
            Contrat contrat = new Contrat();
            contrat.setEmploye(emp1);
            contrat.setTypeContrat("CDI");
            contrat.setDateDebut(LocalDate.of(2022, 3, 10));
            contrat.setDateFin(LocalDate.of(2027, 3, 9));
            contrat.setFichierUrl("https://example.com/contrat_emp1.pdf");
            contrat.setStatut(StatutContrat.ACTIF.name());
            contratRepository.save(contrat);
        }

        // 20. Soldes de congés
        if (soldeCongeRepository.count() == 0) {
            soldeCongeRepository.saveAll(Arrays.asList(
                    createSoldeConge(emp1, congePaye, 2025, new BigDecimal("25"), BigDecimal.ZERO, new BigDecimal("25")),
                    createSoldeConge(emp2, congePaye, 2025, new BigDecimal("25"), new BigDecimal("3"), new BigDecimal("22"))
            ));
        }
    }

    // ========== Méthodes de création ==========
    private TypeConge createTypeConge(String nom, boolean deductible, String couleur) {
        TypeConge t = new TypeConge();
        t.setNom(nom);
        t.setDeductible(deductible);
        t.setCouleur(couleur);
        return t;
    }

    private CategorieFrais createCategorieFrais(String nom, BigDecimal plafond, String description) {
        CategorieFrais c = new CategorieFrais();
        c.setNom(nom);
        c.setPlafond(plafond);
        c.setDescription(description);
        return c;
    }

    private User createUser(String email, String pwd, String nom, String prenom, RoleName role, User manager, LocalDate dateEmbauche) {
        User u = new User();
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode(pwd));
        u.setNom(nom);
        u.setPrenom(prenom);
        u.setRole(role);
        u.setManager(manager);
        u.setDateEmbauche(dateEmbauche);
        return u;
    }

    private DemandeConge createDemandeConge(User employe, TypeConge type, LocalDate debut, LocalDate fin, int nbJours, String motif,
                                            StatutDemande statut, String commentaire, LocalDate dateValManager, LocalDate dateValRH) {
        DemandeConge d = new DemandeConge();
        d.setEmploye(employe);
        d.setTypeConge(type);
        d.setDateDebut(debut);
        d.setDateFin(fin);
        d.setNbJours(nbJours);
        d.setMotif(motif);
        d.setStatut(statut);
        d.setCommentaireValidation(commentaire);
        d.setDateValidationManager(dateValManager);
        d.setDateValidationRH(dateValRH);
        return d;
    }

    private NoteFrais createNoteFrais(User employe, CategorieFrais categorie, BigDecimal montant, LocalDate date,
                                      String commentaire, StatutNoteFrais statut, LocalDateTime createdAt,
                                      LocalDate dateRemboursement, BigDecimal montantRembourse) {
        NoteFrais n = new NoteFrais();
        n.setEmploye(employe);
        n.setCategorie(categorie);
        n.setMontant(montant);
        if (date != null) {
            n.setCreatedAt(date.atStartOfDay());
        } else if (createdAt != null) {
            n.setCreatedAt(createdAt);
        }
        n.setCommentaire(commentaire);
        n.setStatut(statut);
        n.setDateRemboursement(dateRemboursement);
        n.setMontantRembourse(montantRembourse);
        return n;
    }

    private Absence createAbsence(User employe, LocalDate date, String motif, boolean justifiee, boolean impactPaie) {
        Absence a = new Absence();
        a.setEmploye(employe);
        a.setDate(date);
        a.setMotif(motif);
        a.setJustifiee(justifiee);
        a.setImpactPaie(impactPaie);
        return a;
    }

    private Retard createRetard(User employe, LocalDate date, int minutesRetard, boolean justifie) {
        Retard r = new Retard();
        r.setEmploye(employe);
        r.setDate(date);
        r.setMinutesRetard(minutesRetard);
        r.setJustifie(justifie);
        return r;
    }

    private Salaire createSalaire(User employe, BigDecimal montant, LocalDate dateDebut) {
        Salaire s = new Salaire();
        s.setEmploye(employe);
        s.setMontant(montant);
        s.setDateDebut(dateDebut);
        return s;
    }

    private FichePaie createFichePaie(User employe, int mois, int annee, BigDecimal base, BigDecimal primes,
                                      BigDecimal deductions, BigDecimal net, LocalDate dateGen) {
        FichePaie f = new FichePaie();
        f.setEmploye(employe);
        f.setMois(mois);
        f.setAnnee(annee);
        f.setSalaireBase(base);
        f.setTotalPrimes(primes);
        f.setTotalDeductions(deductions);
        f.setNetAPayer(net);
        f.setDateGeneration(dateGen);
        return f;
    }

    private Prime createPrime(User employe, BigDecimal montant, String motif, LocalDate date) {
        Prime p = new Prime();
        p.setEmploye(employe);
        p.setMontant(montant);
        p.setMotif(motif);
        p.setDate(date);
        return p;
    }

    private Deduction createDeduction(User employe, BigDecimal montant, String motif, LocalDate date) {
        Deduction d = new Deduction();
        d.setEmploye(employe);
        d.setMontant(montant);
        d.setMotif(motif);
        d.setDate(date);
        return d;
    }

    private Document createDocument(String nom, String url, User auteur, TypeDocumentCible cible, Long cibleId, LocalDate dateEnvoi) {
        Document d = new Document();
        d.setNom(nom);
        d.setUrl(url);
        d.setAuteur(auteur);
        d.setCible(cible);
        d.setCibleId(cibleId);
        d.setDateEnvoi(dateEnvoi);
        return d;
    }

    private Notification createNotification(User user, String titre, String contenu, String type, boolean lu, LocalDateTime date) {
        Notification n = new Notification();
        n.setUser(user);
        n.setTitre(titre);
        n.setContenu(contenu);
        n.setType(type);
        n.setLu(lu);
        n.setDate(date);
        return n;
    }

    private Message createMessage(User expediteur, User destinataire, String contenu, String fichierNom, String fichierUrl, String type, LocalDateTime createdAt) {
        Message m = new Message();
        m.setExpediteur(expediteur);
        m.setDestinataire(destinataire);
        m.setContenu(contenu);
        m.setFichierNom(fichierNom);
        m.setFichierUrl(fichierUrl);
        m.setType(type);
        m.setCreatedAt(createdAt);
        m.setLu(false);
        return m;
    }

    private Depart createDepart(User employe, TypeDepart type, LocalDate dateEffet, String motif, StatutDemande statut) {
        Depart d = new Depart();
        d.setEmploye(employe);
        d.setType(type);
        d.setDateEffet(dateEffet);
        d.setMotif(motif);
        d.setStatut(statut);
        return d;
    }

    private DemandeMutation createDemandeMutation(User employe, TypeMutation type, String nouveauPoste, String nouveauService,
                                                  BigDecimal nouveauSalaire, String motif, StatutDemande statut,
                                                  String commentaire, LocalDate dateDemande) {
        DemandeMutation dm = new DemandeMutation();
        dm.setEmploye(employe);
        dm.setType(type);
        dm.setNouveauPoste(nouveauPoste);
        dm.setNouveauService(nouveauService);
        dm.setNouveauSalaire(nouveauSalaire);
        dm.setMotif(motif);
        dm.setStatut(statut);
        dm.setCommentaireValidation(commentaire);
        dm.setDateDemande(dateDemande);
        return dm;
    }

    private SoldeConge createSoldeConge(User employe, TypeConge type, int annee, BigDecimal initial, BigDecimal pris, BigDecimal restant) {
        SoldeConge s = new SoldeConge();
        s.setEmploye(employe);
        s.setTypeConge(type);
        s.setAnnee(annee);
        s.setSoldeInitial(initial);
        s.setSoldePris(pris);
        s.setSoldeRestant(restant);
        return s;
    }
}