package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class MaladieDTO {
    private Long id;
    private Long employeId;
    private String employeNom;
    private String employePrenom;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String motif;
    private String commentaire;
}