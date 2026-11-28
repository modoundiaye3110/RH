package com.rh.gestionrh.service;

import com.rh.gestionrh.model.HistoriqueStatut;
import com.rh.gestionrh.repository.HistoriqueStatutRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HistoriqueStatutService {
    private final HistoriqueStatutRepository historiqueStatutRepository;

    @Transactional
    public void enregistrerChangement(String entityType, Long entityId, String ancienStatut, String nouveauStatut, Long userId) {
        HistoriqueStatut hs = new HistoriqueStatut();
        hs.setEntityType(entityType);
        hs.setEntityId(entityId);
        hs.setAncienStatut(ancienStatut);
        hs.setNouveauStatut(nouveauStatut);
        hs.setUserId(userId);
        hs.setDateChangement(LocalDateTime.now());
        historiqueStatutRepository.save(hs);
    }

    public List<HistoriqueStatut> getHistorique(String entityType, Long entityId) {
        return historiqueStatutRepository.findByEntityTypeAndEntityIdOrderByDateChangementDesc(entityType, entityId);
    }
}