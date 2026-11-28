package com.rh.gestionrh.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.rh.gestionrh.enums.StatutDemande;
import com.rh.gestionrh.enums.TypeMutation;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "demande_mutation")
@Data
public class DemandeMutation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employe_id")
    @JsonIgnore
    private User employe; // bénéficiaire

    @ManyToOne
    @JoinColumn(name = "initiateur_id")
    @JsonIgnore
    private User initiateur; // celui qui a créé la demande

    @Enumerated(EnumType.STRING)
    private TypeMutation type;

    private String nouveauPoste;
    private String nouveauService;
    private BigDecimal nouveauSalaire;
    private String motif;

    @Enumerated(EnumType.STRING)
    private StatutDemande statut;

    private String commentaireValidation;
    private LocalDate dateDemande;

    // Validations (manager supprimé)
    private LocalDateTime dateValidationRH;
    private LocalDateTime dateValidationAdmin;
    private Long rhValidateurId;
    private Long adminValidateurId;
}