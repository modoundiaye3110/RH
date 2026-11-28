package com.rh.gestionrh.dto;

import lombok.Data;

@Data
public class DocumentCreateDTO {
    private String nom;
    private String type;
    private String url;
}