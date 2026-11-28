package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Document;
import com.rh.gestionrh.enums.TypeDocumentCible;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByAuteurId(Long auteurId);
    List<Document> findByCibleAndCibleId(TypeDocumentCible cible, Long cibleId);
    List<Document> findByCible(TypeDocumentCible cible);
    
    @Query("SELECT d FROM Document d WHERE d.cible = 'TOUS' OR (d.cible = 'EMPLOYE' AND d.cibleId = :employeId) OR (d.cible = 'GROUPE' AND d.cibleId IN (SELECT g.id FROM Groupe g JOIN g.membres m WHERE m.id = :employeId))")
    List<Document> findDocumentsAccessiblesParEmploye(@Param("employeId") Long employeId);
    
    void deleteByAuteurId(Long auteurId);
}