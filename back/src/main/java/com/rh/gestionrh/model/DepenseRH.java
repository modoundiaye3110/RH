package com.rh.gestionrh.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "depense_rh")
@Data
public class DepenseRH {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String service;
    private String categorie;
    private BigDecimal montant;
    private LocalDate date;
    private String description;
    private String modePaiement;
}