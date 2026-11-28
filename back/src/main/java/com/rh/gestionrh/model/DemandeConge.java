package com.rh.gestionrh.model;

import com.rh.gestionrh.enums.StatutDemande;
import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDate;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "demande_conge")
@Data
public class DemandeConge {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employe_id")
    @JsonIgnore
    private User employe;

    @ManyToOne(fetch = FetchType.EAGER)   // EAGER pour éviter LazyInitializationException
    @JoinColumn(name = "type_conge_id")
    private TypeConge typeConge;

    private LocalDate dateDebut;
    private LocalDate dateFin;
    private int nbJours;
    private String motif;

    @Enumerated(EnumType.STRING)
    private StatutDemande statut;

    private String commentaireValidation;
    private LocalDate dateValidationManager;
    private LocalDate dateValidationRH;
}