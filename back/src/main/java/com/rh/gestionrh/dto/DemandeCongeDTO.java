package com.rh.gestionrh.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DemandeCongeDTO {
    private Long id;
    private Long userId;
    private String employeNom;
    private String employePrenom;
    private Long typeCongeId;
    private String typeCongeNom;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private Integer nbJours;
    private String motif;
    private String statut;
    private LocalDate dateCreation;
}