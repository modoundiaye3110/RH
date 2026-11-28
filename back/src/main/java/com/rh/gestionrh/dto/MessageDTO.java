package com.rh.gestionrh.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class MessageDTO {
    private Long id;
    private Long expediteurId;
    private Long destinataireId;
    private String contenu;
    private String type;
    private String fichierNom;
    private String fichierUrl;
    private boolean lu;
    private LocalDateTime createdAt;
}