package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findByDestinataireIdAndLuFalse(Long destinataireId);
    List<Message> findByDestinataireIdOrderByCreatedAtDesc(Long destinataireId);
    List<Message> findByExpediteurIdOrderByCreatedAtDesc(Long expediteurId);
    
    @Query("SELECT m FROM Message m WHERE (m.expediteur.id = :user1Id AND m.destinataire.id = :user2Id) OR (m.expediteur.id = :user2Id AND m.destinataire.id = :user1Id) ORDER BY m.createdAt ASC")
    List<Message> findConversation(Long user1Id, Long user2Id);

    void deleteByExpediteurId(Long expediteurId);
    void deleteByDestinataireId(Long destinataireId);

    // 🔥 Compter les messages non lus pour un utilisateur
    long countByDestinataireIdAndLuFalse(Long destinataireId);

    // 🔥 Compter les messages non lus groupés par expéditeur
    @Query("SELECT m.expediteur.id, COUNT(m) FROM Message m WHERE m.destinataire.id = :destinataireId AND m.lu = false GROUP BY m.expediteur.id")
    List<Object[]> countNonLusByExpediteur(@Param("destinataireId") Long destinataireId);
}