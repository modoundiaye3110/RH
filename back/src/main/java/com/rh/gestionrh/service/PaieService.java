package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.PaieRequestDTO;
import com.rh.gestionrh.model.*;
import com.rh.gestionrh.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PaieService {
    private final FichePaieRepository fichePaieRepository;
    private final PrimeRepository primeRepository;
    private final DeductionRepository deductionRepository;
    private final SalaireRepository salaireRepository;
    private final AbsenceRepository absenceRepository;
    private final RetardRepository retardRepository;
    private final UserRepository userRepository;

    @Transactional
    public FichePaie genererFichePaie(PaieRequestDTO dto) {
        Long employeId = dto.getEmployeId();
        int annee = dto.getAnnee();
        List<Integer> moisList = dto.getMois();
        String contenuPdfBase64 = dto.getContenuPdf();

        User employe = userRepository.findById(employeId)
                .orElseThrow(() -> new RuntimeException("Employé non trouvé"));

        BigDecimal salaireMensuel = getSalaireMensuel(employeId);
        BigDecimal salaireTotal = BigDecimal.ZERO;
        BigDecimal primesTotal = BigDecimal.ZERO;
        BigDecimal deductionsTotal = BigDecimal.ZERO;

        for (Integer mois : moisList) {
            salaireTotal = salaireTotal.add(salaireMensuel);
            BigDecimal primesMois = calculerTotalPrimes(employeId, mois, annee);
            primesTotal = primesTotal.add(primesMois);
            BigDecimal deductionsMois = calculerPenalitesAbsences(employeId, mois, annee, salaireMensuel)
                    .add(calculerPenalitesRetards(employeId, mois, annee, salaireMensuel));
            deductionsTotal = deductionsTotal.add(deductionsMois);
        }

        BigDecimal net = salaireTotal.add(primesTotal).subtract(deductionsTotal);

        FichePaie fiche = new FichePaie();
        fiche.setEmploye(employe);
        fiche.setMois(moisList.get(0));
        fiche.setAnnee(annee);
        fiche.setSalaireBase(salaireTotal);
        fiche.setTotalPrimes(primesTotal);
        fiche.setTotalDeductions(deductionsTotal);
        fiche.setNetAPayer(net);
        fiche.setDateGeneration(LocalDate.now());
        fiche.setContenuPdf(contenuPdfBase64 != null ? contenuPdfBase64 : "");
        return fichePaieRepository.save(fiche);
    }

    public List<FichePaie> getHistorique(Long employeId) {
        return fichePaieRepository.findByEmployeIdOrderByAnneeDescMoisDesc(employeId);
    }

    public FichePaie getFiche(Long id) {
        return fichePaieRepository.findById(id).orElseThrow();
    }

    public boolean sontPayes(Long employeId, int annee, List<Integer> mois) {
        for (Integer m : mois) {
            if (!fichePaieRepository.findByEmployeIdAndMoisAndAnnee(employeId, m, annee).isPresent()) {
                return false;
            }
        }
        return true;
    }

    private BigDecimal getSalaireMensuel(Long employeId) {
        return salaireRepository.findFirstByEmployeIdOrderByDateDebutDesc(employeId)
                .map(Salaire::getMontant)
                .orElse(BigDecimal.ZERO);
    }

    private BigDecimal calculerTotalPrimes(Long employeId, int mois, int annee) {
        try {
            List<Prime> primes = primeRepository.findByEmployeIdAndMoisAndAnnee(employeId, mois, annee);
            return primes.stream().map(Prime::getMontant).reduce(BigDecimal.ZERO, BigDecimal::add);
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }

    private BigDecimal calculerPenalitesAbsences(Long employeId, int mois, int annee, BigDecimal salaireBase) {
        try {
            YearMonth ym = YearMonth.of(annee, mois);
            LocalDate debut = ym.atDay(1);
            LocalDate fin = ym.atEndOfMonth();
            long nbAbsencesNonJustifiees = absenceRepository.countByEmployeIdAndJustifieeFalseAndDateBetween(employeId, debut, fin);
            BigDecimal journeeSalaire = salaireBase.divide(BigDecimal.valueOf(22), RoundingMode.HALF_UP);
            return journeeSalaire.multiply(BigDecimal.valueOf(nbAbsencesNonJustifiees));
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }

    private BigDecimal calculerPenalitesRetards(Long employeId, int mois, int annee, BigDecimal salaireBase) {
        try {
            YearMonth ym = YearMonth.of(annee, mois);
            LocalDate debut = ym.atDay(1);
            LocalDate fin = ym.atEndOfMonth();
            Integer totalMinutes = retardRepository.sumMinutesRetardByEmployeIdAndDateBetween(employeId, debut, fin);
            if (totalMinutes == null) totalMinutes = 0;
            BigDecimal heureSalaire = salaireBase.divide(BigDecimal.valueOf(22 * 8), RoundingMode.HALF_UP);
            return heureSalaire.multiply(BigDecimal.valueOf(totalMinutes)).divide(BigDecimal.valueOf(60), RoundingMode.HALF_UP);
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }
}