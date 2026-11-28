package com.rh.gestionrh.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class SalaireDTO {
    private Long id;
    private Long employeId;
    private BigDecimal montant;
    private LocalDate dateDebut;
}