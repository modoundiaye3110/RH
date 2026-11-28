package com.rh.gestionrh.dto;

import lombok.Data;
import java.util.List;

@Data
public class GroupeDTO {
    private Long id;
    private String nom;
    private Long managerId;
    private List<Long> employeIds;
    private String createdAt; // facultatif, pour l'affichage
}