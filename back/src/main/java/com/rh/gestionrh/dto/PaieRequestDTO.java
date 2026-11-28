package com.rh.gestionrh.dto;

import lombok.Data;
import java.util.List;

@Data
public class PaieRequestDTO {
    private Long employeId;
    private int annee;
    private List<Integer> mois;
    private String contenuPdf;
}