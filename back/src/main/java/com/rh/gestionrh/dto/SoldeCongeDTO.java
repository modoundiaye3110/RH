package com.rh.gestionrh.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class SoldeCongeDTO {
    private Long id;
    private Long employeId;
    private String employeNom;
    private String employePrenom;
    private Long typeCongeId;
    private String typeCongeNom;
    private int annee;
    private BigDecimal soldeInitial;
    private BigDecimal soldePris;
    private BigDecimal soldeRestant;
}