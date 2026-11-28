package com.rh.gestionrh.dto;

import com.rh.gestionrh.model.JourFerie;
import lombok.AllArgsConstructor;
import lombok.Data;
import java.util.List;

@Data
@AllArgsConstructor
public class DashboardAdminDTO {
    private long effectifTotal;
    private long congesEnAttente;
    private long notesARembourser;
    private JourFerie prochainFerie;
    private List<DemandeCongeDTO> dernieresDemandes; // ← changement ici
}