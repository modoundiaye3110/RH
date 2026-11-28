import { useAuth } from "@/context/AuthContext";
import { UserCircle, Mail, Briefcase, Calendar, Lock, Check, X, Loader2, FileText, Download, Award } from "lucide-react";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { changePassword } from "@/services/authService";
import { documentService } from "@/services/documentService";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SharedProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  // États pour le changement de mot de passe
  const [changingPwd, setChangingPwd] = useState(false);
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [pwdStrength, setPwdStrength] = useState(0);
  const [isChangingPwd, setIsChangingPwd] = useState(false);

  // États pour les documents
  const [documents, setDocuments] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);

  // Chargement des documents
  useEffect(() => {
    if (!user) return;
    const fetchDocs = async () => {
      try {
        const docs = await documentService.getDocumentsRecus();
        setDocuments(Array.isArray(docs) ? docs : []);
      } catch (error) {
        console.error("Erreur chargement documents:", error);
      } finally {
        setLoadingDocs(false);
      }
    };
    fetchDocs();
  }, [user]);

  // Changement de mot de passe
  const savePwd = async () => {
    if (!user) return;
    if (!currentPwd.trim()) {
      toast({ title: "Erreur", description: "Veuillez saisir votre mot de passe actuel", variant: "destructive" });
      return;
    }
    if (newPwd !== confirmPwd) {
      toast({ title: "Erreur", description: "Les mots de passe ne correspondent pas", variant: "destructive" });
      return;
    }
    if (newPwd.length < 6) {
      toast({ title: "Erreur", description: "Le mot de passe doit faire au moins 6 caractères", variant: "destructive" });
      return;
    }
    setIsChangingPwd(true);
    try {
      await changePassword({ currentPassword: currentPwd, newPassword: newPwd });
      toast({ title: "Mot de passe modifié", description: "Votre mot de passe a été mis à jour" });
      setChangingPwd(false);
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
      setPwdStrength(0);
    } catch (error: any) {
      console.error("Erreur changement mot de passe:", error);
      toast({
        title: "Erreur",
        description: error.response?.data?.message || error.message || "Impossible de changer le mot de passe",
        variant: "destructive",
      });
    } finally {
      setIsChangingPwd(false);
    }
  };

  // Évaluation de la force du mot de passe
  const evaluatePassword = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^a-zA-Z0-9]/.test(pwd)) score++;
    return Math.min(score, 4);
  };

  const handlePwdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setNewPwd(val);
    setPwdStrength(evaluatePassword(val));
  };

  // Calcul de l'ancienneté
  const getAnciennete = () => {
    if (!user?.dateEmbauche) return { years: 0, months: 0, display: "N/A" };
    const embauche = new Date(user.dateEmbauche);
    const now = new Date();
    const diff = now.getTime() - embauche.getTime();
    const years = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
    const months = Math.floor((diff % (365.25 * 24 * 60 * 60 * 1000)) / (30.44 * 24 * 60 * 60 * 1000));
    let display = "";
    if (years === 0) {
      display = `${months} mois`;
    } else {
      display = `${years} an${years > 1 ? 's' : ''}${months > 0 ? ` et ${months} mois` : ''}`;
    }
    return { years, months, display };
  };

  // Vérifier si l'anniversaire d'embauche est proche (dans le mois)
  const isEmbaucheAnniversaireProche = () => {
    if (!user?.dateEmbauche) return false;
    const embauche = new Date(user.dateEmbauche);
    const now = new Date();
    const nextAnniversary = new Date(now.getFullYear(), embauche.getMonth(), embauche.getDate());
    if (nextAnniversary < now) {
      nextAnniversary.setFullYear(now.getFullYear() + 1);
    }
    const diffDays = Math.ceil((nextAnniversary.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 30;
  };

  const anciennete = getAnciennete();
  const procheAnniversaire = isEmbaucheAnniversaireProche();

  if (!user) return null;

  return (
    <div className="page-container">
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Colonne gauche - Avatar & Infos */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-elevated">
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center">
                <Avatar className="h-24 w-24 ring-4 ring-primary/20 shadow-lg shadow-primary/10">
                  <AvatarImage src={user.photoUrl || undefined} alt={`${user.prenom} ${user.nom}`} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-primary/60 text-4xl font-bold text-primary-foreground">
                    {user.prenom?.[0] || ""}{user.nom?.[0] || ""}
                  </AvatarFallback>
                </Avatar>
                <h2 className="font-heading text-xl font-bold text-foreground mt-4">{user.prenom} {user.nom}</h2>
                <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
                <Badge className="mt-2 bg-primary/10 text-primary border-primary/20">{user.role}</Badge>
              </div>

              <div className="mt-6 space-y-3">
                {[
                  { icon: UserCircle, label: "Prénom", value: user.prenom },
                  { icon: UserCircle, label: "Nom", value: user.nom },
                  { icon: Mail, label: "Email", value: user.email },
                  { icon: Briefcase, label: "Rôle", value: user.role },
                  { icon: Calendar, label: "Embauche", value: user.dateEmbauche ? new Date(user.dateEmbauche).toLocaleDateString("fr-FR") : "N/A" },
                ].map((f) => (
                  <div key={f.label} className="flex items-center gap-3 rounded-lg bg-secondary/50 px-4 py-3 border border-border/50">
                    <f.icon className="h-4 w-4 shrink-0 text-primary/70" />
                    <div className="flex-1">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{f.label}</p>
                      <p className="text-sm font-medium text-foreground">{f.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Changer le mot de passe */}
              <div className="mt-6 border-t border-border pt-4">
                {changingPwd ? (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Mot de passe actuel</Label>
                      <Input
                        type="password"
                        value={currentPwd}
                        onChange={(e) => setCurrentPwd(e.target.value)}
                        className="h-9 bg-background/50"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Nouveau mot de passe</Label>
                      <Input
                        type="password"
                        value={newPwd}
                        onChange={handlePwdChange}
                        className="h-9 bg-background/50"
                      />
                      {newPwd && (
                        <div className="mt-1">
                          <Progress value={(pwdStrength / 4) * 100} className="h-1.5" />
                          <p className="text-[10px] text-muted-foreground mt-1">
                            Force : {pwdStrength === 0 && "Très faible"}
                            {pwdStrength === 1 && "Faible"}
                            {pwdStrength === 2 && "Moyenne"}
                            {pwdStrength === 3 && "Forte"}
                            {pwdStrength === 4 && "Très forte"}
                          </p>
                        </div>
                      )}
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Confirmer le mot de passe</Label>
                      <Input
                        type="password"
                        value={confirmPwd}
                        onChange={(e) => setConfirmPwd(e.target.value)}
                        className="h-9 bg-background/50"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={savePwd} disabled={isChangingPwd}>
                        {isChangingPwd ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                        {isChangingPwd ? "..." : "Modifier"}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setChangingPwd(false)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button variant="outline" size="sm" onClick={() => setChangingPwd(true)} className="w-full">
                    <Lock className="mr-1 h-4 w-4" />Changer le mot de passe
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Colonne droite - Ancienneté & Documents */}
        <div className="lg:col-span-3 space-y-6">
          {/* Ancienneté */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                Anniversaire / Ancienneté
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-secondary/30 rounded-xl p-6 border border-border/50 text-center">
                <p className="text-3xl font-bold text-primary">{anciennete.display}</p>
                <p className="text-sm text-muted-foreground mt-1">Ancienneté dans l'entreprise</p>
                {procheAnniversaire && (
                  <Badge variant="default" className="mt-3 bg-primary/20 text-primary border-primary/30">
                    🎉 Anniversaire d'embauche dans moins de 30 jours !
                  </Badge>
                )}
                {user.dateEmbauche && (
                  <p className="text-xs text-muted-foreground mt-4">
                    Date d'embauche : {new Date(user.dateEmbauche).toLocaleDateString('fr-FR')}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Mes documents */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Mes documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingDocs ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : documents.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Aucun document reçu</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {documents.slice(0, 5).map((d) => (
                    <div key={d.id} className="flex items-center gap-3 rounded-lg bg-secondary/30 border border-border/50 px-4 py-3">
                      <FileText className="h-4 w-4 text-primary/70 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{d.nom}</p>
                        <p className="text-xs text-muted-foreground">{d.type} • {d.dateEnvoi ? new Date(d.dateEnvoi).toLocaleDateString("fr-FR") : ""}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 text-primary hover:text-primary/80"
                        onClick={() => window.open(d.url, "_blank")}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {documents.length > 5 && (
                    <p className="text-xs text-muted-foreground text-center pt-2">
                      + {documents.length - 5} autres documents
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SharedProfile;