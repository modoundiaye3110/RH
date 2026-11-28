package com.rh.gestionrh.dto;

import lombok.Data;

@Data
public class TypeCongeDTO {
    private Long id;
    private String nom;
    private Boolean deductible;
    private String couleur;
}