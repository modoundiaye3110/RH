package com.rh.gestionrh.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "document_contrat")
@Data
public class DocumentContrat {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "contrat_id")
    private Contrat contrat;

    private String nom;
    private String type; // "INITIAL", "RENOUVELEMENT", "RESILIATION"
    private LocalDate date;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String contenuBase64;
}