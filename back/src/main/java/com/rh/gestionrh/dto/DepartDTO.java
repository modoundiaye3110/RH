package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class DepartDTO {
    private Long id;
    private Long employeId;
    private String employeNom;
    private String employePrenom;
    private String type;
    private LocalDate datePreavis;
    private LocalDate dateEffet;
    private String motif;
    private String entretienSortie;
    private String statut;
    private String commentaireValidation;
    
    // Champs de traçage
    private LocalDateTime dateValidationRH;
    private LocalDateTime dateValidationAdmin;
    private Long rhValidateurId;
    private Long adminValidateurId;
    private Long refuseurId;
}