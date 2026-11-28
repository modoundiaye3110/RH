package com.rh.gestionrh.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class UtilisateurDTO {
    private Long id;
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private String adresse;
    private String cni;
    private String poste;
    private String service;
    private LocalDate dateEmbauche;
    private String roleLibelle;
    private Long managerId;
    private BigDecimal soldeCongeActuel;
    private String photoUrl; // ✅ AJOUT (pour la photo de profil)
}