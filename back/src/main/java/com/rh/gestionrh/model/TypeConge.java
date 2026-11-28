package com.rh.gestionrh.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import java.util.List;

@Entity
@Table(name = "type_conge")
@Data
public class TypeConge {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private boolean deductible;
    private String couleur;

    @OneToMany(mappedBy = "typeConge")
    @JsonIgnore  // Évite la boucle avec SoldeConge
    private List<SoldeConge> soldes;
}