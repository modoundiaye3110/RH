import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getUsersForOrganigramme, User } from "@/services/userService";
import { getGroupesForOrganigramme } from "@/services/groupeService";
import { getConversation, envoyerMessage, getNonLusParContact, marquerTousCommeLus, Message, uploadFichier } from "@/services/messageService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import FileUpload from "@/components/FileUpload";
import { Input } from "@/components/ui/input";
import { Send, Paperclip, Megaphone, MessageSquare, Search, Filter, Calendar } from "lucide-react";
import { toast } from "sonner";

const ManagerMessagerie = () => {
  const { user, refreshUnreadCount } = useAuth();
  const [contacts, setContacts] = useState<User[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [conversation, setConversation] = useState<Message[]>([]);
  const [contenu, setContenu] = useState("");
  const [type, setType] = useState<Message["type"]>("message");
  const [fichier, setFichier] = useState<File | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [searchContact, setSearchContact] = useState("");
  const [nonLusCounts, setNonLusCounts] = useState<Record<number, number>>({});
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  useEffect(() => {
    if (!user) return;
    const loadData = async () => {
      try {
        const [users, groupes, counts] = await Promise.all([
          getUsersForOrganigramme(),
          getGroupesForOrganigramme(),
          getNonLusParContact()
        ]);

        const contactsSet = new Set<number>();
        const allContacts: User[] = [];

        const employesDirects = users.filter(u => u.managerId === user.id);
        employesDirects.forEach(u => {
          if (u.id !== user.id && !contactsSet.has(u.id)) {
            contactsSet.add(u.id);
            allContacts.push(u);
          }
        });

        const groupesDuManager = groupes.filter(g => g.managerId === user.id);
        const membresGroupesIds = new Set<number>();
        groupesDuManager.forEach(g => {
          g.employeIds.forEach(id => membresGroupesIds.add(id));
        });
        const membresGroupes = users.filter(u => membresGroupesIds.has(u.id));
        membresGroupes.forEach(u => {
          if (u.id !== user.id && !contactsSet.has(u.id)) {
            contactsSet.add(u.id);
            allContacts.push(u);
          }
        });

        const rhEtAdmin = users.filter(u => u.role === "RH" || u.role === "ADMIN");
        rhEtAdmin.forEach(u => {
          if (u.id !== user.id && !contactsSet.has(u.id)) {
            contactsSet.add(u.id);
            allContacts.push(u);
          }
        });

        setContacts(allContacts);
        setNonLusCounts(counts);
        if (allContacts.length && !selectedId) setSelectedId(allContacts[0].id);
      } catch (error) {
        console.error("Erreur chargement initial:", error);
      }
    };
    loadData();
  }, [user]);

  useEffect(() => {
    if (!user || !selectedId) return;
    const loadConversationAndMarkRead = async () => {
      try {
        const c = await getConversation(selectedId);
        setConversation(c);
        await marquerTousCommeLus(selectedId);
        setNonLusCounts(prev => ({ ...prev, [selectedId]: 0 }));
        await refreshUnreadCount();
      } catch (error) {
        console.error("Erreur chargement conversation:", error);
      }
    };
    loadConversationAndMarkRead();
  }, [selectedId, user, refreshUnreadCount]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [conversation]);

  const selected = useMemo(() => contacts.find((u) => u.id === selectedId), [contacts, selectedId]);

  const send = async () => {
    if (!user || !selectedId) return;
    if (!contenu.trim() && !fichier) {
      toast.error("Saisissez un contenu ou joignez un fichier");
      return;
    }
    try {
      let fileUrl = null;
      let fileName = null;
      if (fichier) {
        fileUrl = await uploadFichier(fichier);
        fileName = fichier.name;
      }
      await envoyerMessage(
        selectedId,
        contenu.trim() || (fichier ? `Fichier : ${fileName}` : ""),
        fichier ? "fichier" : type,
        fileName,
        fileUrl
      );
      setContenu("");
      setFichier(null);
      setType("message");
      toast.success("Message envoyé");
      const c = await getConversation(selectedId);
      setConversation(c);
    } catch (error) {
      console.error("Erreur envoi:", error);
      toast.error("Erreur lors de l'envoi");
    }
  };

  const filteredMessages = useMemo(() => {
    let msgs = conversation;
    if (filterType !== "all") msgs = msgs.filter(m => m.type === filterType);
    if (search) msgs = msgs.filter(m => m.contenu.toLowerCase().includes(search.toLowerCase()));
    if (startDate) {
      const start = new Date(startDate);
      msgs = msgs.filter(m => new Date(m.createdAt) >= start);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      msgs = msgs.filter(m => new Date(m.createdAt) <= end);
    }
    return msgs;
  }, [conversation, filterType, search, startDate, endDate]);

  const filteredContacts = contacts.filter(u =>
    `${u.prenom} ${u.nom}`.toLowerCase().includes(searchContact.toLowerCase())
  );

  if (!user) return null;

  const resetFilters = () => {
    setSearch("");
    setFilterType("all");
    setStartDate("");
    setEndDate("");
  };

  return (
    <div className="page-container">
      <div className="mb-6 flex items-center gap-3">
        <MessageSquare className="h-6 w-6 text-primary" />
        <h1 className="font-heading text-2xl font-bold text-foreground">Messagerie Manager</h1>
      </div>

      {contacts.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-muted-foreground">Aucun contact autorisé.</CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Mes contacts</CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher..."
                  value={searchContact}
                  onChange={(e) => setSearchContact(e.target.value)}
                  className="pl-8 h-9 text-sm"
                />
              </div>
            </CardHeader>
            <CardContent className="p-2">
              <div className="space-y-1">
                {filteredContacts.map((u) => {
                  const nonLus = nonLusCounts[u.id] || 0;
                  return (
                    <button
                      key={u.id}
                      onClick={() => setSelectedId(u.id)}
                      className={`w-full text-left rounded-md px-3 py-2 transition-colors ${selectedId === u.id ? "bg-primary/10 text-primary border border-primary/30" : "hover:bg-muted"}`}
                    >
                      <div className="flex justify-between items-center">
                        <p className="font-medium text-sm">{u.prenom} {u.nom}</p>
                        {nonLus > 0 && (
                          <Badge variant="secondary" className="bg-destructive text-white text-xs rounded-full px-1.5">
                            {nonLus > 99 ? '99+' : nonLus}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                      <p className="text-[10px] text-muted-foreground/70 mt-0.5">{u.role}</p>
                    </button>
                  );
                })}
                {filteredContacts.length === 0 && (
                  <p className="text-center text-sm text-muted-foreground py-4">Aucun contact trouvé</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="flex flex-col min-h-[60vh]">
            <CardHeader className="border-b">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <CardTitle className="text-base">
                  {selected ? `Conversation avec ${selected.prenom} ${selected.nom}` : "Sélectionnez un contact"}
                </CardTitle>
                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Filtrer dans la conversation..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-8 h-8 w-48 text-xs"
                    />
                  </div>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-32 h-8 text-xs">
                      <Filter className="h-3 w-3 mr-1" />
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous</SelectItem>
                      <SelectItem value="message">Messages</SelectItem>
                      <SelectItem value="ordre">Ordres</SelectItem>
                      <SelectItem value="fichier">Fichiers</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <Input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="h-8 w-32 text-xs"
                      placeholder="Du"
                    />
                    <span className="text-xs text-muted-foreground">→</span>
                    <Input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="h-8 w-32 text-xs"
                      placeholder="Au"
                    />
                  </div>
                  <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8 text-xs">
                    Réinitialiser
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-3 p-4">
              <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[45vh]">
                {filteredMessages.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground py-8">Aucun message. Démarrez la conversation.</p>
                ) : filteredMessages.map((m) => {
                  const mine = Number(m.expediteurId) === Number(user.id);
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${mine ? "bg-cyan-100 text-cyan-900" : "bg-muted text-foreground"}`}>
                        <div className="flex items-center gap-2 mb-1">
                          {m.type === "ordre" && <Badge variant="secondary" className="bg-warning/20 text-warning text-[10px]"><Megaphone className="h-3 w-3 mr-1" />Ordre</Badge>}
                          {m.type === "fichier" && <Badge variant="secondary" className="bg-info/20 text-info text-[10px]"><Paperclip className="h-3 w-3 mr-1" />Fichier</Badge>}
                          <span className="text-[10px] opacity-70">{new Date(m.createdAt).toLocaleString()}</span>
                          {!mine && !m.lu && <span className="ml-2 text-[10px] text-primary">●</span>}
                        </div>
                        <p className="text-sm whitespace-pre-wrap">{m.contenu}</p>
                        {m.fichierUrl && (
                          <a href={m.fichierUrl} target="_blank" rel="noopener noreferrer" className="mt-1 block text-xs underline opacity-90">
                            📎 {m.fichierNom || "Fichier joint"}
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t pt-3 space-y-2">
                <div className="flex gap-2">
                  <Select value={type} onValueChange={(v) => setType(v as Message["type"])}>
                    <SelectTrigger className="w-32 h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="message">Message</SelectItem>
                      <SelectItem value="ordre">Ordre</SelectItem>
                    </SelectContent>
                  </Select>
                  <Textarea
                    value={contenu}
                    onChange={(e) => setContenu(e.target.value)}
                    placeholder="Écrivez votre message…"
                    rows={2}
                    className="flex-1 resize-none"
                  />
                </div>
                <FileUpload
                  onFileSelected={(file) => setFichier(file)}
                  label={fichier ? "Fichier joint" : "Joindre un fichier (optionnel)"}
                />
                <div className="flex justify-end">
                  <Button onClick={send} disabled={!selectedId} className="gap-2">
                    <Send className="h-4 w-4" /> Envoyer
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ManagerMessagerie;