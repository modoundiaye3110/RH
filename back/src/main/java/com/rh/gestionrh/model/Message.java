package com.rh.gestionrh.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "message")
@Data
public class Message {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "expediteur_id")
    @JsonIgnore
    private User expediteur;

    @ManyToOne
    @JoinColumn(name = "destinataire_id")
    @JsonIgnore
    private User destinataire;

    private String contenu;
    private String type;
    private String fichierNom;
    private String fichierUrl;
    private boolean lu;
    private LocalDateTime createdAt;
}