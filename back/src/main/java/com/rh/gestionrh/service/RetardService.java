package com.rh.gestionrh.service;

import com.rh.gestionrh.model.Retard;
import com.rh.gestionrh.repository.RetardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RetardService {
    private final RetardRepository retardRepository;

    @Transactional
    public Retard save(Retard retard) {
        return retardRepository.save(retard);
    }

    public List<Retard> getByEmploye(Long employeId) {
        return retardRepository.findByEmployeId(employeId);
    }

    @Transactional
    public void delete(Long id) {
        retardRepository.deleteById(id);
    }
}