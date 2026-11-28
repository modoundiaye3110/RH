package com.rh.gestionrh.dto;

import lombok.Data;

@Data
public class MessageRequestDTO {
    private Long destinataireId;
    private String contenu;
    private String type;
    private String fichierNom;
    private String fichierUrl;
}