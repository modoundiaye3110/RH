package com.rh.gestionrh.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class DemandeMutationCreateDTO {
    @NotNull
    private Long employeId;

    @NotBlank
    private String type; // "MUTATION" ou "PROMOTION"

    @NotBlank
    private String nouveauPoste;

    private String nouveauService;
    private BigDecimal nouveauSalaire;

    @NotBlank
    private String motif;

    private LocalDate dateDemande;
    private Long initiateurId; // optionnel, sera déduit du token
}