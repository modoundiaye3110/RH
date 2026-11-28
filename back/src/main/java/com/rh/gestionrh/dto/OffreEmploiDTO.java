package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class OffreEmploiDTO {
    private Long id;
    private String titre;
    private String description;
    private String service;
    private String typeContrat;
    private LocalDate datePublication;
    private String statut; // OUVERTE ou FERMEE
}