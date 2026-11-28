package com.rh.gestionrh.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "commentaire")
@Data
public class Commentaire {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String demandeType;
    private Long demandeId;

    @ManyToOne
    @JoinColumn(name = "auteur_id")
    @JsonIgnore
    private User auteur;

    private String contenu;
    private LocalDateTime dateCreation;
}