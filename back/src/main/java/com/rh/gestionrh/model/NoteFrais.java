package com.rh.gestionrh.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.rh.gestionrh.enums.StatutNoteFrais;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "note_frais")
@Data
public class NoteFrais {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employe_id")
    @JsonIgnore
    private User employe;

    @ManyToOne(fetch = FetchType.EAGER)   // ← AJOUT
    @JoinColumn(name = "categorie_id")
    private CategorieFrais categorie;

    private BigDecimal montant;
    private String motif;
    private StatutNoteFrais statut;
    private String commentaire;
    private LocalDateTime createdAt;
    private LocalDate dateRemboursement;
    private BigDecimal montantRembourse;
}