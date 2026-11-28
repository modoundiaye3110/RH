import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Sparkles, Shield, Zap, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// 🎨 Composant pour les particules flottantes
const FloatingParticles = () => {
  const [particles, setParticles] = useState<
    { id: number; x: number; y: number; size: number; speed: number; opacity: number }[]
  >([]);

  useEffect(() => {
    const count = 25;
    const newParticles = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 2 + Math.random() * 4,
      speed: 0.2 + Math.random() * 0.3,
      opacity: 0.3 + Math.random() * 0.5,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-yellow-400/30"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
            opacity: p.opacity,
          }}
          animate={{
            y: [0, -20, 0],
            x: [0, 10, 0],
            opacity: [p.opacity, p.opacity * 0.5, p.opacity],
          }}
          transition={{
            duration: 4 + p.speed * 3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: p.id * 0.1,
          }}
        />
      ))}
    </div>
  );
};

const Login = () => {
  const [email, setEmail] = useState("admin@rh.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [exit, setExit] = useState(false);
  const [isFocusedEmail, setIsFocusedEmail] = useState(false);
  const [isFocusedPassword, setIsFocusedPassword] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      setMouse({
        x: e.clientX / window.innerWidth - 0.5,
        y: e.clientY / window.innerHeight - 0.5,
      });
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const success = await login(email, password);
    if (!success) {
      setLoading(false);
      setError("Email ou mot de passe incorrect");
      return;
    }

    setExit(true);
    setTimeout(() => {
      navigate("/");
    }, 900);
  };

  return (
    <AnimatePresence>
      {!exit && (
        <motion.div
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.08, filter: "blur(12px)" }}
          className="min-h-screen flex text-white relative overflow-hidden"
        >
          {/* 🎨 Fond animé avec dégradé dynamique + particules */}
          <div
            className="absolute inset-0 transition-transform duration-300"
            style={{
              transform: `translate(${mouse.x * 15}px, ${mouse.y * 15}px)`,
              background:
                "radial-gradient(circle at 20% 20%, #0f172a 0%, transparent 50%), radial-gradient(circle at 80% 30%, #1e3a5f 0%, transparent 55%), radial-gradient(circle at 60% 80%, #2d4a7a 0%, transparent 50%), radial-gradient(circle at 50% 0%, #facc15 0%, transparent 70%)",
              opacity: 1,
            }}
          />
          <FloatingParticles />

          {/* 🌟 LOADER amélioré */}
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/95 backdrop-blur-sm"
            >
              <div className="text-center relative">
                <motion.div
                  className="absolute inset-0 -z-10"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.2, 0.5, 0.2],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <div className="w-32 h-32 rounded-full border-4 border-yellow-400/20 mx-auto" />
                </motion.div>
                <motion.div
                  animate={{
                    scale: [1, 1.05, 1],
                  }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                >
                  <h1 className="text-yellow-400 text-4xl font-bold tracking-wider">
                    N'DIAYE BUSINESS
                  </h1>
                </motion.div>
                <p className="text-blue-200 mt-2 text-sm tracking-widest">
                  Connexion en cours...
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{
                        y: [0, -12, 0],
                        scale: [1, 0.8, 1],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 0.8,
                        delay: i * 0.2,
                      }}
                      className="w-3 h-3 bg-yellow-400 rounded-full shadow-lg shadow-yellow-400/50"
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* LEFT COLUMN – avec plus d’animations */}
          <div className="hidden lg:flex w-1/2 flex-col justify-center px-16 z-10 relative">
            <motion.div
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="mb-8 flex items-center gap-5"
            >
              <motion.div
                whileHover={{ scale: 1.05, rotate: 3 }}
                whileTap={{ scale: 0.95 }}
                className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full 
                  bg-gradient-to-br from-[#0F172A] to-[#1E3A5F] text-2xl font-extrabold tracking-wider text-[#D4AF37] 
                  ring-2 ring-[#D4AF37]/60 shadow-2xl shadow-[#D4AF37]/20"
              >
                <motion.span
                  animate={{ rotate: [0, 5, 0, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                  MN
                </motion.span>
                <motion.div
                  className="absolute inset-0 rounded-full bg-[#D4AF37]/20"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </motion.div>
              <span className="text-3xl font-bold text-[#D4AF37] drop-shadow-lg">
                N'DIAYE BUSINESS
              </span>
            </motion.div>

            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-5xl font-bold text-blue-50 leading-tight"
            >
              Plateforme RH <br />
              <span className="text-[#D4AF37]">intelligente & moderne</span>
            </motion.h1>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-blue-100/80 mt-4 text-lg max-w-md"
            >
              Optimisez la gestion de vos ressources humaines avec une solution
              simple, rapide et pensée pour les entreprises modernes.
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-8 space-y-3 text-sm text-blue-100/70"
            >
              {[
                { icon: Zap, text: "Automatisation des processus RH" },
                { icon: Sparkles, text: "Suivi des performances en temps réel" },
                { icon: Shield, text: "Sécurité et gestion hiérarchique" },
                { icon: Users, text: "Expérience utilisateur simplifiée" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  className="flex items-center gap-3"
                  whileHover={{ x: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <item.icon className="h-5 w-5 text-[#D4AF37]" />
                  <span>{item.text}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* RIGHT COLUMN – FORMULAIRE avec animations */}
          <div className="w-full lg:w-1/2 flex items-center justify-center z-10 px-6 py-8">
            <motion.form
              onSubmit={handleSubmit}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="
                w-[440px]
                bg-blue-950/60
                backdrop-blur-xl
                border border-blue-700/50
                rounded-3xl
                p-8
                shadow-2xl shadow-blue-900/50
                relative overflow-hidden
              "
            >
              {/* Dégradé lumineux en arrière-plan */}
              <motion.div
                className="absolute -top-20 -right-20 w-64 h-64 bg-yellow-400/10 rounded-full blur-3xl"
                animate={{
                  x: [0, 30, 0],
                  y: [0, -20, 0],
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="absolute -bottom-20 -left-20 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl"
                animate={{
                  x: [0, -30, 0],
                  y: [0, 20, 0],
                }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              />

              <div className="relative z-10">
                <motion.h2
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="text-3xl font-bold text-yellow-400 mb-1"
                >
                  Connexion
                </motion.h2>
                <p className="text-blue-200 text-sm mb-6">
                  Accédez à votre espace RH sécurisé
                </p>

                <div className="space-y-4">
                  <div>
                    <Label className="text-blue-100 text-xs uppercase tracking-wider">
                      Email
                    </Label>
                    <motion.div
                      animate={{ scale: isFocusedEmail ? 1.01 : 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onFocus={() => setIsFocusedEmail(true)}
                        onBlur={() => setIsFocusedEmail(false)}
                        className="
                          mt-1
                          bg-blue-900/40 border-blue-700 text-white
                          focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400/50
                          transition-all duration-200
                          placeholder:text-blue-300/40
                        "
                        placeholder="votre@email.com"
                      />
                    </motion.div>
                  </div>

                  <div>
                    <Label className="text-blue-100 text-xs uppercase tracking-wider">
                      Mot de passe
                    </Label>
                    <motion.div
                      animate={{ scale: isFocusedPassword ? 1.01 : 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={() => setIsFocusedPassword(true)}
                        onBlur={() => setIsFocusedPassword(false)}
                        className="
                          mt-1
                          bg-blue-900/40 border-blue-700 text-white
                          focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400/50
                          transition-all duration-200
                          placeholder:text-blue-300/40
                        "
                        placeholder="••••••••"
                      />
                    </motion.div>
                  </div>
                </div>

                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-yellow-400 text-sm mt-3 bg-yellow-400/10 px-3 py-2 rounded-lg border border-yellow-400/20"
                  >
                    {error}
                  </motion.p>
                )}

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="mt-6"
                >
                  <Button
                    type="submit"
                    disabled={loading}
                    className="
                      w-full
                      bg-gradient-to-r from-blue-700 to-blue-600
                      hover:from-yellow-400 hover:to-yellow-500
                      hover:text-blue-950
                      transition-all duration-300
                      font-semibold
                      shadow-lg shadow-blue-700/30
                      hover:shadow-yellow-400/30
                      border-0
                      py-6
                      text-base
                      relative overflow-hidden group
                    "
                  >
                    <span className="relative z-10 flex items-center justify-center">
                      <LogIn className="mr-2 h-5 w-5 group-hover:rotate-12 transition-transform duration-300" />
                      {loading ? "Connexion..." : "Se connecter"}
                    </span>
                    <motion.span
                      className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "0%" }}
                      transition={{ duration: 0.4 }}
                    />
                  </Button>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-center text-xs text-blue-300/70 mt-8"
                >
                  © 2026 N'DIAYE BUSINESS – Tous droits réservés
                </motion.p>
              </div>
            </motion.form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Login;