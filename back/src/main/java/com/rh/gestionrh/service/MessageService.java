package com.rh.gestionrh.service;

import com.rh.gestionrh.model.Message;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class MessageService {
    private final MessageRepository messageRepository;
    private final UserService userService;

    @Transactional
    public Message envoyerMessage(Long expediteurId, Long destinataireId, String contenu, String type, String fichierNom, String fichierUrl) {
        User expediteur = userService.findById(expediteurId).orElseThrow();
        User destinataire = userService.findById(destinataireId).orElseThrow();
        Message msg = new Message();
        msg.setExpediteur(expediteur);
        msg.setDestinataire(destinataire);
        msg.setContenu(contenu);
        msg.setType(type != null ? type : "message");
        msg.setFichierNom(fichierNom);
        msg.setFichierUrl(fichierUrl);
        msg.setLu(false);
        msg.setCreatedAt(LocalDateTime.now());
        return messageRepository.save(msg);
    }

    public List<Message> getConversation(Long user1Id, Long user2Id) {
        return messageRepository.findConversation(user1Id, user2Id);
    }

    public List<Message> getMessagesRecus(Long userId) {
        return messageRepository.findByDestinataireIdOrderByCreatedAtDesc(userId);
    }

    public List<Message> getMessagesEnvoyes(Long userId) {
        return messageRepository.findByExpediteurIdOrderByCreatedAtDesc(userId);
    }

    public long getNombreNonLus(Long userId) {
        return messageRepository.countByDestinataireIdAndLuFalse(userId);
    }

    public Map<Long, Long> getNonLusParContact(Long destinataireId) {
        List<Object[]> results = messageRepository.countNonLusByExpediteur(destinataireId);
        Map<Long, Long> map = new HashMap<>();
        for (Object[] row : results) {
            map.put((Long) row[0], (Long) row[1]);
        }
        return map;
    }

    @Transactional
    public void marquerTousCommeLus(Long destinataireId, Long expediteurId) {
        List<Message> messages = messageRepository.findConversation(expediteurId, destinataireId)
                .stream()
                .filter(m -> m.getDestinataire().getId().equals(destinataireId) && !m.isLu())
                .toList();
        if (!messages.isEmpty()) {
            messages.forEach(m -> m.setLu(true));
            messageRepository.saveAll(messages);
        }
    }
}