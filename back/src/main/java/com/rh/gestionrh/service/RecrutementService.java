package com.rh.gestionrh.service;

import com.rh.gestionrh.model.*;
import com.rh.gestionrh.repository.*;
import com.rh.gestionrh.enums.EtapeCandidature;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecrutementService {
    private final OffreEmploiRepository offreRepository;
    private final CandidatRepository candidatRepository;

    // Offres
    public List<OffreEmploi> getAllOffres() {
        return offreRepository.findAll();
    }

    @Transactional
    public OffreEmploi createOffre(OffreEmploi offre) {
        return offreRepository.save(offre);
    }

    @Transactional
    public void deleteOffre(Long id) {
        offreRepository.deleteById(id);
    }

    // Candidats
    public List<Candidat> getAllCandidats() {
        return candidatRepository.findAll();
    }

    @Transactional
    public Candidat createCandidat(Candidat candidat) {
        return candidatRepository.save(candidat);
    }

    @Transactional
    public Candidat updateCandidatEtape(Long id, String nouvelleEtape) {
        Candidat c = candidatRepository.findById(id).orElseThrow();
        c.setEtape(EtapeCandidature.valueOf(nouvelleEtape));
        return candidatRepository.save(c);
    }
}