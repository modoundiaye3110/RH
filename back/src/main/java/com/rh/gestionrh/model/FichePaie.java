package com.rh.gestionrh.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "fiche_paie")
@Data
public class FichePaie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employe_id")
    @JsonIgnore
    private User employe;

    private int mois;
    private int annee;
    private BigDecimal salaireBase;
    private BigDecimal totalPrimes;
    private BigDecimal totalDeductions;
    private BigDecimal netAPayer;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String contenuPdf;   // ← AJOUTER CE CHAMP

    private LocalDate dateGeneration;
}