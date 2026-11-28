package com.rh.gestionrh.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class NoteFraisDTO {
    private Long id;
    private Long userId;
    private String employeNom;
    private String employePrenom;
    private Long categorieId;
    private String categorieNom;
    private BigDecimal montant;
    private String motif;
    private String statut;
    private LocalDateTime createdAt;
    private LocalDate dateRemboursement;
}