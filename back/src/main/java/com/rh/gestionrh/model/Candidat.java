package com.rh.gestionrh.model;

import com.rh.gestionrh.enums.EtapeCandidature;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "candidat")
@Data
public class Candidat {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "offre_id")
    private OffreEmploi offre;

    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private String cvUrl;

    @Enumerated(EnumType.STRING)
    private EtapeCandidature etape;

    private String notes;
    private LocalDate dateCandidature;
}