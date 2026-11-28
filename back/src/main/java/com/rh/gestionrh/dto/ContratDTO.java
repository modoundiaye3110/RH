package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class ContratDTO {
    private Long id;
    private Long employeId;
    private String employeNom;
    private String employePrenom;
    private String typeContrat;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String statut;
    private List<DocumentContratDTO> documents;
}