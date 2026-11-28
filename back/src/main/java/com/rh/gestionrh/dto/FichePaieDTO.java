package com.rh.gestionrh.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FichePaieDTO {
    private Long id;
    private Long employeId;
    private String employeNom;
    private int mois;
    private int annee;
    private BigDecimal salaireBase;
    private BigDecimal totalPrimes;
    private BigDecimal totalDeductions;
    private BigDecimal netAPayer;
    private String contenuPdf;
}