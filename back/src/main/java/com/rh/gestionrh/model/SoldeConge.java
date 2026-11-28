package com.rh.gestionrh.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "solde_conge")
@Data
public class SoldeConge {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employe_id")
    @JsonIgnore
    private User employe;

    @ManyToOne
    @JoinColumn(name = "type_conge_id")
    private TypeConge typeConge;

    private int annee;
    private BigDecimal soldeInitial;
    private BigDecimal soldePris;
    private BigDecimal soldeRestant;
}