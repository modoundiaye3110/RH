package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class DocumentContratDTO {
    private Long id;
    private String nom;
    private String type;
    private LocalDate date;
    private String contenuBase64;
}