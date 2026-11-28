package com.rh.gestionrh.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "offre_emploi")
@Data
@NoArgsConstructor
public class OffreEmploi {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titre;
    private String description;
    private String service;
    private String typeContrat; // CDI, CDD, Stage, Alternance, Freelance
    private LocalDate datePublication;
    private String statut; // OUVERTE, FERMEE

    @JsonIgnore
    @OneToMany(mappedBy = "offre", cascade = CascadeType.ALL)
    private List<Candidat> candidats = new ArrayList<>();
}