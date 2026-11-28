package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ResiliationRequestDTO {
    private LocalDate dateEffet;
    private String motif;
    private String documentBase64; // PDF de résiliation
}