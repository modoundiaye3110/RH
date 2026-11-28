package com.rh.gestionrh.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "visite_medicale")
@Data
public class VisiteMedicale {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employe_id")
    private User employe;

    private LocalDate dateVisite;
    private String type;
    private String commentaire;
    private String fichierUrl;
}