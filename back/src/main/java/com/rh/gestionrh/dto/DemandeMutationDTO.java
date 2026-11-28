package com.rh.gestionrh.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class DemandeMutationDTO {
    private Long id;
    private Long employeId;
    private String employeNom;
    private String employePrenom;
    private Long initiateurId;
    private String initiateurNom;
    private String initiateurPrenom;
    private String type;
    private String nouveauPoste;
    private String nouveauService;
    private BigDecimal nouveauSalaire;
    private String motif;
    private String statut;
    private String commentaireValidation;
    private LocalDate dateDemande;
    private LocalDateTime dateValidationRH;
    private LocalDateTime dateValidationAdmin;
    private Long rhValidateurId;
    private Long adminValidateurId;
}