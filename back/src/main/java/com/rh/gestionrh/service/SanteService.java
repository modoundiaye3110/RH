package com.rh.gestionrh.service;

import com.rh.gestionrh.model.AccidentTravail;
import com.rh.gestionrh.model.Maladie;
import com.rh.gestionrh.model.VisiteMedicale;
import com.rh.gestionrh.repository.AccidentTravailRepository;
import com.rh.gestionrh.repository.MaladieRepository;
import com.rh.gestionrh.repository.VisiteMedicaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SanteService {
    private final AccidentTravailRepository accidentRepository;
    private final MaladieRepository maladieRepository;
    private final VisiteMedicaleRepository visiteRepository;

    // Accidents
    public List<AccidentTravail> getAllAccidents() {
        return accidentRepository.findAll();
    }

    public List<AccidentTravail> getAccidentsByEmploye(Long employeId) {
        return accidentRepository.findByEmployeId(employeId);
    }

    @Transactional
    public AccidentTravail createAccident(AccidentTravail accident) {
        return accidentRepository.save(accident);
    }

    // Maladies
    public List<Maladie> getAllMaladies() {
        return maladieRepository.findAll();
    }

    public List<Maladie> getMaladiesByEmploye(Long employeId) {
        return maladieRepository.findByEmployeId(employeId);
    }

    @Transactional
    public Maladie createMaladie(Maladie maladie) {
        return maladieRepository.save(maladie);
    }

    // Visites
    public List<VisiteMedicale> getAllVisites() {
        return visiteRepository.findAll();
    }

    public List<VisiteMedicale> getVisitesByEmploye(Long employeId) {
        return visiteRepository.findByEmployeId(employeId);
    }

    @Transactional
    public VisiteMedicale createVisite(VisiteMedicale visite) {
        return visiteRepository.save(visite);
    }
}