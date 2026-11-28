package com.rh.gestionrh.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.rh.gestionrh.enums.StatutDemande;
import com.rh.gestionrh.enums.TypeDepart;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "depart")
@Data
public class Depart {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employe_id")
    @JsonIgnore
    private User employe;

    @Enumerated(EnumType.STRING)
    private TypeDepart type;

    private LocalDate datePreavis;
    private LocalDate dateEffet;
    private String motif;
    private String entretienSortie;

    @Enumerated(EnumType.STRING)
    private StatutDemande statut;

    private String commentaireValidation;

    // Traçage des validations
    private LocalDateTime dateValidationRH;
    private LocalDateTime dateValidationAdmin;
    private Long rhValidateurId;
    private Long adminValidateurId;

    // Pour le refus
    private Long refuseurId;
}