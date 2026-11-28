package com.rh.gestionrh.enums;

public enum StatutDemande {
    EN_ATTENTE,
    VALIDE_MANAGER,   // Pour les congés (validé par le manager)
    VALIDE_RH,        // Pour les départs (validé par le RH)
    VALIDE_ADMIN,     // Pour les départs (validé par l'Admin)
    VALIDE,           // Définitif (les deux ont validé)
    REFUSE
}