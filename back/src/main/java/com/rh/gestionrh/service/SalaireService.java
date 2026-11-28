package com.rh.gestionrh.service;

import com.rh.gestionrh.model.Salaire;
import com.rh.gestionrh.repository.SalaireRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SalaireService {
    private final SalaireRepository salaireRepository;

    @Transactional
    public Salaire create(Salaire salaire) {
        return salaireRepository.save(salaire);
    }

    public List<Salaire> getHistorique(Long employeId) {
        return salaireRepository.findByEmployeIdOrderByDateDebutDesc(employeId);
    }

    public Salaire getCurrentSalaire(Long employeId) {
        return salaireRepository.findFirstByEmployeIdOrderByDateDebutDesc(employeId)
                .orElseThrow(() -> new RuntimeException("Aucun salaire trouvé"));
    }
}