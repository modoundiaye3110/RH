package com.rh.gestionrh.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "historique_statut")
@Data
public class HistoriqueStatut {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String entityType;
    private Long entityId;
    private String ancienStatut;
    private String nouveauStatut;
    private String commentaire;
    private Long userId;
    private LocalDateTime dateChangement;
}