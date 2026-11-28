package com.rh.gestionrh.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.rh.gestionrh.enums.RoleName;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "utilisateur")
@Data
@NoArgsConstructor
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private String prenom;
    private String email;
    private String password;
    private String telephone;
    private String adresse;
    private String cni;
    private String poste;
    private String service;
    private LocalDate dateEmbauche;
    private BigDecimal soldeCongeActuel;

    // 🔥 NOUVEAU : photo de profil
    private String photoUrl;

    @ManyToOne
    @JoinColumn(name = "manager_id")
    private User manager;

    @JsonIgnore
    @OneToMany(mappedBy = "manager")
    private List<User> subordonnes = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    private RoleName role;

    @ManyToOne
    @JoinColumn(name = "groupe_id")
    private Groupe groupe;

    @JsonIgnore
    @OneToMany(mappedBy = "employe", cascade = CascadeType.ALL)
    private List<DemandeConge> demandesConges = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "employe")
    private List<NoteFrais> notesFrais = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "employe")
    private List<FichePaie> fichesPaie = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "employe")
    private List<Prime> primes = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "employe")
    private List<Deduction> deductions = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "employe")
    private List<SoldeConge> soldesConges = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "employe")
    private List<Absence> absences = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "employe")
    private List<Retard> retards = new ArrayList<>();
}