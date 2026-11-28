package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class DepartCreateDTO {
    private Long employeId;
    private String type;
    private LocalDate datePreavis;
    private LocalDate dateEffet;
    private String motif;
    private String entretienSortie;
}