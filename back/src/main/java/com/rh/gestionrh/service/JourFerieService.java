package com.rh.gestionrh.service;

import com.rh.gestionrh.model.JourFerie;
import com.rh.gestionrh.repository.JourFerieRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class JourFerieService {
    private final JourFerieRepository jourFerieRepository;

    public List<JourFerie> getByAnnee(int annee) {
        LocalDate debut = LocalDate.of(annee, 1, 1);
        LocalDate fin = LocalDate.of(annee, 12, 31);
        return jourFerieRepository.findByDateBetween(debut, fin);
    }

    public boolean isFerie(LocalDate date) {
        return jourFerieRepository.findByDate(date).isPresent();
    }

    @Transactional
    public JourFerie ajouterJourFerie(LocalDate date, String libelle) {
        JourFerie jf = new JourFerie();
        jf.setDate(date);
        jf.setLibelle(libelle);
        return jourFerieRepository.save(jf);
    }

    @Transactional
    public void supprimerJourFerie(Long id) {
        jourFerieRepository.deleteById(id);
    }
}