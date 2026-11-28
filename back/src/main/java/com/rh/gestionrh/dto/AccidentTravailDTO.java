package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class AccidentTravailDTO {
    private Long id;
    private Long employeId;
    private String employeNom;
    private String employePrenom;
    private LocalDate date;
    private String description;
    private String lieu;
    private String gravite; // BENIN, GRAVE, CRITIQUE
}