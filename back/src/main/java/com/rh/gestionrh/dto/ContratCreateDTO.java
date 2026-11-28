package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ContratCreateDTO {
    private Long employeId;
    private String typeContrat;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String documentBase64; // PDF initial encodé en base64
}