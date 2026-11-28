package com.rh.gestionrh.service;

import com.rh.gestionrh.dto.EvenementCalendrierDTO;
import com.rh.gestionrh.model.DemandeConge;
import com.rh.gestionrh.model.AccidentTravail;
import com.rh.gestionrh.model.Depart;
import com.rh.gestionrh.model.JourFerie;
import com.rh.gestionrh.enums.StatutDemande;
import com.rh.gestionrh.repository.DemandeCongeRepository;
import com.rh.gestionrh.repository.AccidentTravailRepository;
import com.rh.gestionrh.repository.DepartRepository;
import com.rh.gestionrh.repository.JourFerieRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CalendrierService {
    private final DemandeCongeRepository congeRepository;
    private final AccidentTravailRepository accidentRepository;
    private final DepartRepository departRepository;
    private final JourFerieRepository ferieRepository;

    public List<EvenementCalendrierDTO> getEvenements(LocalDate debut, LocalDate fin, Long userId, String role) {
        List<EvenementCalendrierDTO> events = new ArrayList<>();

        // Congés validés
        List<DemandeConge> conges = congeRepository.findByStatut(StatutDemande.VALIDE);
        for (DemandeConge c : conges) {
            if (!c.getDateFin().isBefore(debut) && !c.getDateDebut().isAfter(fin)) {
                events.add(new EvenementCalendrierDTO(
                        c.getId(), "CONGE", c.getDateDebut(), c.getDateFin(),
                        c.getEmploye().getPrenom() + " " + c.getEmploye().getNom(),
                        "#4CAF50"));
            }
        }

        // Accidents
        List<AccidentTravail> accidents = accidentRepository.findAll();
        for (AccidentTravail a : accidents) {
            if (!a.getDate().isBefore(debut) && !a.getDate().isAfter(fin)) {
                events.add(new EvenementCalendrierDTO(
                        a.getId(), "ACCIDENT", a.getDate(), a.getDate(),
                        a.getEmploye().getPrenom() + " " + a.getEmploye().getNom() + " - " + a.getDescription(),
                        "#F44336"));
            }
        }

        // Départs
        List<Depart> departs = departRepository.findAll();
        for (Depart d : departs) {
            LocalDate dateEffet = d.getDateEffet();
            if (!dateEffet.isBefore(debut) && !dateEffet.isAfter(fin)) {
                events.add(new EvenementCalendrierDTO(
                        d.getId(), "DEPART", dateEffet, dateEffet,
                        d.getEmploye().getPrenom() + " " + d.getEmploye().getNom() + " (" + d.getType() + ")",
                        "#FF9800"));
            }
        }

        // Jours fériés
        List<JourFerie> feries = ferieRepository.findAll();
        for (JourFerie f : feries) {
            LocalDate date = f.getDate();
            if (!date.isBefore(debut) && !date.isAfter(fin)) {
                events.add(new EvenementCalendrierDTO(
                        f.getId(), "FERIE", date, date, f.getLibelle(), "#2196F3"));
            }
        }
        return events;
    }
}