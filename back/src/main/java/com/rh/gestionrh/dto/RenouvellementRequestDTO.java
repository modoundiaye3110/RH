package com.rh.gestionrh.dto;

import lombok.Data;

@Data
public class RenouvellementRequestDTO {
    private Integer annees;
    private String motif;
    private String documentBase64; // PDF de renouvellement
}