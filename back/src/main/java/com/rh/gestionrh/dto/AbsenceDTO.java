package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class AbsenceDTO {
    private Long id;
    private Long employeId;
    private String employeNom;
    private String employePrenom;
    private LocalDate date;
    private String motif;
    private Boolean justifiee;
    private Boolean impactPaie;
}