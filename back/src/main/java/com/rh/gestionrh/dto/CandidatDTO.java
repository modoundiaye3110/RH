package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class CandidatDTO {
    private Long id;
    private Long offreId;
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private String cvUrl;
    private String etape;        // SOURCING, PRESELECTION, etc.
    private String notes;
    private LocalDate dateCandidature;
}