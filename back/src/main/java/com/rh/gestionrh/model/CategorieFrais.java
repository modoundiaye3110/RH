package com.rh.gestionrh.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Entity
@Table(name = "categorie_frais")
@Data
public class CategorieFrais {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private BigDecimal plafond;
    private String description;

    @OneToMany(mappedBy = "categorie")
    @JsonIgnore   // ← AJOUT
    private List<NoteFrais> notesFrais;
}