package com.rh.gestionrh.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EvenementCalendrierDTO {
    private Long id;
    private String type;      // "CONGE", "ACCIDENT", "DEPART", "FERIE"
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String titre;
    private String couleur;   // code hexadécimal
}