package com.rh.gestionrh.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardManagerDTO {
    private long effectifEquipe;
    private long congesEnAttente;
    private long notesARembourser;
    private long demandesATraiter;
    private long totalCongesRestantsEquipe;
}