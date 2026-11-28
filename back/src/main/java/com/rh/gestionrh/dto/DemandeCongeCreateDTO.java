package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class DemandeCongeCreateDTO {
    private Long typeCongeId;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String motif;
}