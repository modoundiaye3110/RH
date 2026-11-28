package com.rh.gestionrh.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardRHDTO {
    private long effectifTotal;
    private long congesEnAttente;
    private long notesARembourser;
    private long totalCongesPris;
    private long demandesATraiter;
}