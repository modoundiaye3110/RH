package com.rh.gestionrh.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.rh.gestionrh.enums.GraviteAccident;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "accident_travail")
@Data
public class AccidentTravail {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employe_id")
    @JsonIgnore  // ← AJOUTER CECI
    private User employe;

    private LocalDate date;
    private String description;
    private String lieu;

    @Enumerated(EnumType.STRING)
    private GraviteAccident gravite;
}