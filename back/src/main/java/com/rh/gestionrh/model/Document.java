package com.rh.gestionrh.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.rh.gestionrh.enums.TypeDocumentCible;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "document")
@Data
public class Document {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private String type;          // AJOUTÉ
    private String url;

    @ManyToOne
    @JoinColumn(name = "auteur_id")
    @JsonIgnore
    private User auteur;

    @Enumerated(EnumType.STRING)
    private TypeDocumentCible cible;

    private Long cibleId;

    private LocalDate dateEnvoi;
}