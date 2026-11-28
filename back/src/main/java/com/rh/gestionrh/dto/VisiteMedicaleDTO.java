package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class VisiteMedicaleDTO {
    private Long id;
    private Long employeId;
    private String employeNom;
    private String employePrenom;
    private LocalDate dateVisite;
    private String type;
    private String commentaire;
    private String fichierUrl;
}