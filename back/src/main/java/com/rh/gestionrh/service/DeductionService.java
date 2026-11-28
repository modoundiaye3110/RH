package com.rh.gestionrh.service;

import com.rh.gestionrh.model.Deduction;
import com.rh.gestionrh.repository.DeductionRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DeductionService {
    private final DeductionRepository deductionRepository;
    private final UserRepository userRepository;

    public List<Deduction> getDeductionsByEmploye(Long employeId) {
        LocalDate now = LocalDate.now();
        LocalDate start = now.withDayOfMonth(1);
        LocalDate end = now.withDayOfMonth(now.lengthOfMonth());
        return deductionRepository.findByEmployeIdAndDateBetween(employeId, start, end);
    }

    @Transactional
    public Deduction create(Deduction deduction) {
        return deductionRepository.save(deduction);
    }

    @Transactional
    public Deduction update(Long id, Deduction deduction) {
        Deduction existing = deductionRepository.findById(id).orElseThrow();
        existing.setMontant(deduction.getMontant());
        existing.setMotif(deduction.getMotif());
        existing.setDate(deduction.getDate());
        return deductionRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        deductionRepository.deleteById(id);
    }
}