package com.rh.gestionrh.service;

import com.rh.gestionrh.model.SoldeConge;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.model.TypeConge;
import com.rh.gestionrh.repository.SoldeCongeRepository;
import com.rh.gestionrh.repository.UserRepository;
import com.rh.gestionrh.repository.TypeCongeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SoldeCongeService {
    private final SoldeCongeRepository soldeRepository;
    private final UserRepository userRepository;
    private final TypeCongeRepository typeCongeRepository;

    public List<SoldeConge> findAll() {
        return soldeRepository.findAll();
    }

    public List<SoldeConge> findByEmploye(Long employeId) {
        return soldeRepository.findByEmployeId(employeId);
    }

    public List<SoldeConge> findByEmployeIds(List<Long> employeIds) {
        if (employeIds == null || employeIds.isEmpty()) {
            return new ArrayList<>();
        }
        return soldeRepository.findByEmployeIdIn(employeIds);
    }

    public List<SoldeConge> findByEmployeAndAnnee(Long employeId, int annee) {
        return soldeRepository.findByEmployeIdAndAnnee(employeId, annee);
    }

    @Transactional
    public SoldeConge ajuster(Long employeId, Long typeCongeId, Integer ajustement) {
        if (ajustement == null) {
            throw new RuntimeException("L'ajustement ne peut pas être nul");
        }
        int annee = LocalDate.now().getYear();
        SoldeConge solde = soldeRepository.findByEmployeIdAndTypeCongeIdAndAnnee(employeId, typeCongeId, annee)
                .orElseThrow(() -> new RuntimeException("Solde non trouvé pour l'année " + annee));
        BigDecimal ajust = BigDecimal.valueOf(ajustement);
        solde.setSoldeInitial(solde.getSoldeInitial().add(ajust));
        solde.setSoldeRestant(solde.getSoldeRestant().add(ajust));
        return soldeRepository.save(solde);
    }

    @Transactional
    public void deduireSolde(Long employeId, Long typeCongeId, int nbJours, int annee) {
        SoldeConge solde = soldeRepository.findByEmployeIdAndTypeCongeIdAndAnnee(employeId, typeCongeId, annee)
                .orElseThrow(() -> new RuntimeException("Solde non trouvé pour l'année " + annee));
        BigDecimal deduction = BigDecimal.valueOf(nbJours);
        if (solde.getSoldeRestant().compareTo(deduction) < 0) {
            throw new RuntimeException("Solde insuffisant");
        }
        solde.setSoldeRestant(solde.getSoldeRestant().subtract(deduction));
        solde.setSoldePris(solde.getSoldePris().add(deduction));
        soldeRepository.save(solde);
    }

    @Transactional
    public void initialiserSoldeAnnuel(Long employeId, Long typeCongeId, int annee, BigDecimal soldeInitial) {
        User employe = userRepository.findById(employeId)
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        TypeConge typeConge = typeCongeRepository.findById(typeCongeId)
                .orElseThrow(() -> new RuntimeException("Type de congé non trouvé"));
        SoldeConge solde = new SoldeConge();
        solde.setEmploye(employe);
        solde.setTypeConge(typeConge);
        solde.setAnnee(annee);
        solde.setSoldeInitial(soldeInitial);
        solde.setSoldePris(BigDecimal.ZERO);
        solde.setSoldeRestant(soldeInitial);
        soldeRepository.save(solde);
    }

    // 🔥 Nouvelle méthode : initialiser le solde seulement s'il est absent
    @Transactional
    public void initialiserSoldeSiAbsent(Long employeId, Long typeCongeId, int annee) {
        boolean existe = soldeRepository.existsByEmployeIdAndTypeCongeIdAndAnnee(employeId, typeCongeId, annee);
        if (!existe) {
            User employe = userRepository.findById(employeId)
                    .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
            BigDecimal soldeInitial = employe.getSoldeCongeActuel() != null
                    ? employe.getSoldeCongeActuel()
                    : BigDecimal.valueOf(25);
            initialiserSoldeAnnuel(employeId, typeCongeId, annee, soldeInitial);
            log.info("✅ Solde initialisé pour employé {} type {} année {} avec {} jours",
                    employeId, typeCongeId, annee, soldeInitial);
        }
    }
}