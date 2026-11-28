package com.rh.gestionrh.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class NoteFraisCreateDTO {
    private Long categorieId;
    private BigDecimal montant;
    private String motif;
    // plus de justificatif
}