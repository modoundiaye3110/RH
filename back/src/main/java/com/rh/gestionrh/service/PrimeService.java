package com.rh.gestionrh.service;

import com.rh.gestionrh.model.Prime;
import com.rh.gestionrh.repository.PrimeRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PrimeService {
    private final PrimeRepository primeRepository;
    private final UserRepository userRepository;

    public List<Prime> getPrimesByEmploye(Long employeId) {
        LocalDate now = LocalDate.now();
        LocalDate start = now.withDayOfMonth(1);
        LocalDate end = now.withDayOfMonth(now.lengthOfMonth());
        return primeRepository.findByEmployeIdAndDateBetween(employeId, start, end);
    }

    @Transactional
    public Prime create(Prime prime) {
        return primeRepository.save(prime);
    }

    @Transactional
    public Prime update(Long id, Prime prime) {
        Prime existing = primeRepository.findById(id).orElseThrow();
        existing.setMontant(prime.getMontant());
        existing.setMotif(prime.getMotif());
        existing.setDate(prime.getDate());
        return primeRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        primeRepository.deleteById(id);
    }
}