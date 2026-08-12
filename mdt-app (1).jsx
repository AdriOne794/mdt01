import { useState, useEffect, useRef, useCallback, Component } from "react";
import {
  Shield, Radio, Users, FileText, Search, Package, LogOut, Plus, Trash2,
  Pencil, Lock, Car, Clock, DollarSign, AlertTriangle, ChevronRight, X,
  Eye, EyeOff, Check, UserPlus, Siren, BookOpen, Home, RefreshCw
} from "lucide-react";

/* ===================== CONSTANTES ===================== */

const GRADES = [
  "Rookie", "Officier 1", "Officier 2", "Officier 3", "SLO",
  "Sergent", "Lieutenant", "Capitaine", "Major",
  "Adjoint du Chef", "Chef", "Staff"
];
const gi = (g) => GRADES.indexOf(g);
const SERGENT = gi("Sergent");
const ADJOINT = gi("Adjoint du Chef");

const FACTIONS = [
  { id: "sasp-nord", name: "SASP Nord", color: "#00d9ff" },
  { id: "sasp-sud", name: "SASP Sud", color: "#39ff88" },
];

const DEFAULT_STAFF_MATRICULE = "0001";
const DEFAULT_STAFF_PASSWORD = "staff2026";
const factionName = (id) => FACTIONS.find((f) => f.id === id)?.name || id;
const factionColor = (id) => FACTIONS.find((f) => f.id === id)?.color || "#00d9ff";

const DEFAULT_RADIO_CODES = [
  { code: "10-1", desc: "Mauvaise réception" },
  { code: "10-4", desc: "Bien reçu / Compris" },
  { code: "10-6", desc: "Occupé" },
  { code: "10-7", desc: "Hors service" },
  { code: "10-8", desc: "En service" },
  { code: "10-9", desc: "Répétez" },
  { code: "10-12", desc: "Visiteurs présents" },
  { code: "10-15", desc: "Suspect en détention" },
  { code: "10-19", desc: "Retour au poste" },
  { code: "10-20", desc: "Position (localisation)" },
  { code: "10-23", desc: "Arrivée sur les lieux" },
  { code: "10-24", desc: "Intervention terminée" },
  { code: "10-31", desc: "Crime en cours" },
  { code: "10-32", desc: "Personne armée" },
  { code: "10-33", desc: "Urgence / Détresse" },
  { code: "10-38", desc: "Contrôle d'un véhicule" },
  { code: "10-52", desc: "Ambulance demandée" },
  { code: "10-57", desc: "Délit de fuite" },
  { code: "10-70", desc: "Incendie" },
  { code: "10-78", desc: "Besoin de renforts" },
  { code: "10-80", desc: "Poursuite en cours" },
  { code: "10-97", desc: "Sur zone / arrivé" },
  { code: "10-99", desc: "Officier en danger" },
  { code: "Code 1", desc: "Sans urgence" },
  { code: "Code 2", desc: "Urgent, sans sirène" },
  { code: "Code 3", desc: "Urgent, gyrophares et sirène" },
  { code: "Code 4", desc: "Situation sous contrôle" },
  { code: "Code 5", desc: "Planque / surveillance en cours" },
  { code: "Code 6", desc: "Officier sur intervention, éviter la zone" },
  { code: "5-0", desc: "Police dans les parages" },
  { code: "PDP", desc: "Poste de police" },
];

const DEFAULT_PENAL_CODE = (() => {
  const mk = (cat, list) => list.map(([desc, amount]) => ({
    id: crypto.randomUUID(), cat, desc, amount
  }));
  return [
    ...mk("Contraventions", [
      ["Conduite hors route / hors piste", 500],
      ["Franchissement d'une ligne continue", 100],
      ["Usage abusif du klaxon", 100],
      ["Non-respect d'un feu rouge / stop", 400],
      ["Excès de vitesse (5-15 km/h)", 600],
      ["Non-respect d'un véhicule / accès prioritaire", 600],
      ["Non-respect de la distance de sécurité", 150],
      ["Non-respect d'un stop", 600],
      ["Véhicule non conforme (plaque, pneus, etc.)", 600],
      ["Excès de vitesse (15-30 km/h)", 4000],
      ["Entrave à la circulation", 600],
      ["Non-respect d'un véhicule prioritaire", 500],
      ["Participation à une manifestation illégale", 2000],
      ["Ivresse / stupéfiants sur la voie publique", 2000],
      ["Demi-tour non autorisé", 300],
      ["Dépassement dangereux (drift, wheeling...)", 5000],
      ["Exhibition en public", 5000],
      ["Circulation à contresens", 5000],
      ["Insulte envers un civil", 500],
      ["Stationnement gênant ou interdit", 300],
      ["Mendicité", 4500],
      ["Non-port du masque", 7500],
      ["Occupation illégale de l'espace public", 10000],
    ]),
    ...mk("Délits mineurs", [
      ["Diffamation", 25000],
      ["Organisation d'une manifestation illégale", 15000],
      ["Menace ou intimidation envers un civil", 10000],
      ["Conduite d'un véhicule volé", 20000],
      ["Présentation / usage d'une arme en public", 30000],
      ["Discrimination", 15000],
      ["Dégradation des biens publics", 2000],
      ["Entrave à la cour / au jugement", 20000],
      ["Menace envers un responsable de l'État", 65000],
      ["Entrave aux opérations gouvernementales", 60000],
      ["Harcèlement", 15000],
      ["Coups et blessures sur dépositaire de l'autorité publique", 100000],
      ["Chantage", 10000],
      ["Conduite sans permis", 25000],
      ["Tentative de vol de véhicule", 14000],
      ["Outrage à magistrat pendant un procès", 40000],
      ["Mise en danger de la vie d'autrui", 15000],
      ["Entrave aux opérations des forces de l'ordre", 50000],
      ["Extorsion / escroquerie", 60000],
      ["Refus d'obtempérer", 2000],
      ["Atteinte au droit à l'image", 10000],
      ["Abus de confiance", 40000],
      ["Combat clandestin", 55000],
      ["Trouble à l'ordre public", 4000],
      ["Possession de produits illégaux (mineur, < 10)", 30000],
      ["Délit de fuite", 20000],
      ["Dissimulation du visage sur la voie publique", 20000],
      ["Arme blanche sortie en public", 25000],
      ["Outrage envers un représentant de l'État", 20000],
      ["Excès de vitesse (> 30 km/h)", 20000],
      ["Vol de véhicule avec effraction", 35000],
      ["Coups et blessures sur civil", 20000],
      ["Violation de la vie privée", 20000],
      ["Entrave / obstruction à la justice", 60000],
      ["Course illégale", 35000],
      ["Violence animalière", 25000],
      ["Violation du secret médical / professionnel", 50000],
      ["Usurpation d'identité ou de fonction", 55000],
      ["Non-présentation à une convocation police/justice", 25000],
    ]),
    ...mk("Délits majeurs", [
      ["Non-respect d'une mesure d'éloignement", 70000],
      ["Vente de produits illégaux", 30000],
      ["Non-respect d'une décision de justice (entreprise)", 85000],
      ["Non-assistance à personne en danger", 5000],
      ["Arme létale sortie en public", 25000],
      ["Port / utilisation d'équipement illégal", 35000],
      ["Corruption", 27000],
      ["Braquage de supérette", 55000],
      ["Association de malfaiteurs", 30000],
      ["Intrusion dans les locaux d'une agence de l'État", 30000],
      ["Port d'armes illégales", 35000],
      ["Non-respect d'une décision de justice (citoyen)", 50000],
      ["Escroquerie à la personne", 50000],
      ["Possession de produits illégaux (10 à 48)", 50000],
      ["Trafic de produits illégaux (49+) / jour", 60000],
      ["Faux témoignage", 40000],
      ["Usurpation d'identité d'un magistrat", 150000],
      ["Vol avec une arme à feu", 70000],
      ["Vente illégale d'armes blanches", 50000],
      ["Agression sur un civil", 35000],
      ["Agression sur un représentant de l'État", 45000],
      ["Divulgation d'informations confidentielles", 50000],
      ["Entrave à une enquête judiciaire", 45000],
      ["Vol à main armée", 30000],
      ["Port d'armes illégales sans licence", 30000],
      ["Escroquerie à l'entreprise", 50000],
      ["Non-paiement d'un salaire", 25000],
      ["Abus de pouvoir", 50000],
      ["Fabrication de produits stupéfiants", 35000],
      ["Blanchiment d'argent sale", 50000],
      ["Vol de véhicule", 25000],
      ["Falsification de documents officiels", 65000],
      ["Usurpation d'identité", 55000],
      ["Violence avec arme blanche", 35000],
      ["Braquage d'ATM", 35000],
      ["Immigration illégale", 15000],
      ["Blanchiment d'argent", 75000],
      ["Récidive d'infraction (< 30 jours)", 80000],
      ["Complicité de meurtre", 75000],
    ]),
    ...mk("Crimes", [
      ["Prise d'otage sur un magistrat", 150000],
      ["Tir sur civil", 80000],
      ["Tentative de kidnapping / séquestration", 30000],
      ["Prise d'otage sur un civil", 65000],
      ["Tentative d'évasion", 65000],
      ["Meurtre sur un fonctionnaire", 200000],
      ["Évasion", 85000],
      ["Meurtre sur civil", 90000],
      ["Incitation à la violence", 200000],
      ["Participation à une fusillade", 100000],
      ["Braquage de banque", 150000],
      ["Tentative d'homicide sur représentant de l'État", 80000],
      ["Kidnapping / séquestration", 50000],
      ["Tentative d'homicide sur civil", 65000],
      ["Tir sur un agent de l'État", 100000],
      ["Complicité de tir", 50000],
      ["Incitation à la haine", 200000],
      ["Attaque sur un convoi de fonds", 125000],
      ["Prise d'otage sur un représentant de l'État", 130000],
      ["Kidnapping / séquestration multiple", 110000],
      ["Braquage de bijouterie", 230000],
      ["Récidive de possession de drogue", 80000],
    ]),
    ...mk("Crimes fédéraux", [
      ["Accès à des informations secret défense", 100000],
      ["Divulgation d'informations secret défense", 200000],
      ["Tentative d'évasion fédérale", 250000],
      ["Évasion fédérale", 350000],
      ["Acte de barbarie", 250000],
      ["Complot / conspiration", 1000000],
      ["Usage d'une entreprise à des fins illégales", 150000],
      ["Organisation de malfaiteurs (fédéral)", 250000],
      ["Prise d'otage sur un agent fédéral", 130000],
      ["Non-respect des procédures pénales référencées", 250000],
      ["Intrusion dans des locaux fédéraux", 150000],
      ["Commission d'actes de corruption (ripoux)", 1250000],
      ["Entrave à une opération fédérale", 80000],
      ["Usage illégal d'un moyen d'information légale", 150000],
      ["Trafic d'armes", 200000],
      ["Chef d'une organisation criminelle", 500000],
    ]),
  ];
})();

const fmt$ = (n) => "$" + Number(n || 0).toLocaleString("fr-FR");
const fmtDur = (sec) => {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
};
const uid = () => crypto.randomUUID();

/* ===================== STORAGE HELPERS ===================== */

async function loadShared(key, fallback) {
  try {
    const r = await window.storage.get(key, true);
    return r ? JSON.parse(r.value) : fallback;
  } catch {
    return fallback;
  }
}
async function saveShared(key, value) {
  try { await window.storage.set(key, JSON.stringify(value), true); } catch (e) { console.error(e); }
}
async function loadPersonal(key) {
  try {
    const r = await window.storage.get(key, false);
    return r ? JSON.parse(r.value) : null;
  } catch { return null; }
}
async function savePersonal(key, value) {
  try { await window.storage.set(key, JSON.stringify(value), false); } catch (e) { console.error(e); }
}
async function deletePersonal(key) {
  try { await window.storage.delete(key, false); } catch { /* noop */ }
}

/* ===================== UI PRIMITIVES ===================== */

function GlowPanel({ children, className = "", style = {} }) {
  return (
    <div
      className={`rounded-lg border ${className}`}
      style={{
        background: "linear-gradient(180deg, rgba(10,16,22,0.9), rgba(6,10,14,0.9))",
        borderColor: "rgba(0,217,255,0.25)",
        boxShadow: "0 0 24px rgba(0,217,255,0.05), inset 0 0 40px rgba(0,217,255,0.02)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", className = "", disabled, type = "button", title }) {
  const styles = {
    primary: { bg: "rgba(0,217,255,0.12)", border: "#00d9ff", color: "#7fe9ff" },
    danger: { bg: "rgba(255,61,110,0.12)", border: "#ff3d6e", color: "#ff9db3" },
    ghost: { bg: "transparent", border: "rgba(255,255,255,0.15)", color: "#9fb4bd" },
    accent: { bg: "rgba(57,255,136,0.12)", border: "#39ff88", color: "#9dffc4" },
  }[variant];
  return (
    <button
      type={type}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`px-3 py-1.5 rounded text-xs tracking-wide font-mono uppercase transition-all duration-150 flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-125 active:scale-95 ${className}`}
      style={{ background: styles.bg, border: `1px solid ${styles.border}`, color: styles.color }}
    >
      {children}
    </button>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1 text-[11px] uppercase tracking-wider text-cyan-300/60 font-mono">
      {label}
      {children}
    </label>
  );
}
const inputCls = "bg-black/50 border border-cyan-500/25 focus:border-cyan-400 outline-none rounded px-2.5 py-1.5 text-sm text-cyan-100 font-mono placeholder:text-cyan-100/25";

/* ===================== FILET DE SÉCURITÉ ERREURS ===================== */

class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error("ErrorBoundary:", error, info); }
  render() {
    if (this.state.error) {
      return (
        <div className="w-full min-h-[500px] flex items-center justify-center bg-black font-mono p-8">
          <div className="max-w-md w-full border border-red-500/40 rounded-lg p-5 bg-red-950/20">
            <div className="flex items-center gap-2 text-red-400 text-sm font-bold mb-2"><AlertTriangle size={16} /> Une erreur a bloqué l'application</div>
            <div className="text-red-300/80 text-xs mb-3 break-words">{String(this.state.error?.message || this.state.error)}</div>
            <button
              onClick={() => this.setState({ error: null })}
              className="text-xs uppercase tracking-wide px-3 py-1.5 rounded border border-red-400 text-red-300 hover:bg-red-500/10"
            >Réessayer</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function AppWithBoundary() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

/* ===================== APP ===================== */

function App() {
  const [booting, setBooting] = useState(true);
  const [screen, setScreen] = useState("faction"); // faction | login | force-password | dashboard
  const [faction, setFaction] = useState(null);
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [tab, setTab] = useState("accueil");
  const [penalCode, setPenalCode] = useState([]);
  const [radioCodes, setRadioCodes] = useState([]);
  const [citizens, setCitizens] = useState([]);
  const [reports, setReports] = useState([]);
  const [bolos, setBolos] = useState([]);
  const [stock, setStock] = useState([]);
  const [dispatch, setDispatch] = useState([]);
  const [tick, setTick] = useState(0);

  // live clock for service time
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const refreshAll = useCallback(async () => {
    const [u, pc, rc, ci, rp, bl, st, dp] = await Promise.all([
      loadShared("mdt:users", null),
      loadShared("mdt:penalcode", null),
      loadShared("mdt:radiocodes", null),
      loadShared("mdt:citizens", []),
      loadShared("mdt:reports", []),
      loadShared("mdt:bolos", []),
      loadShared("mdt:stock", []),
      loadShared("mdt:dispatch", []),
    ]);
    let usersData = u;
    if (!usersData) {
      usersData = [{
        matricule: DEFAULT_STAFF_MATRICULE, nom: "Direction", prenom: "Staff", password: DEFAULT_STAFF_PASSWORD,
        grade: "Staff", faction: "sasp-nord", dateInscription: new Date().toISOString(),
        enService: false, sessionStart: null, tempsServiceTotal: 0, argentGenere: 0,
      }];
      await saveShared("mdt:users", usersData);
    } else if (!usersData.some((x) => x.grade === "Staff")) {
      // sécurité : s'assurer qu'il existe toujours au moins un compte Staff pour pouvoir administrer le site
      usersData = [...usersData, {
        matricule: DEFAULT_STAFF_MATRICULE, nom: "Direction", prenom: "Staff", password: DEFAULT_STAFF_PASSWORD,
        grade: "Staff", faction: "sasp-nord", dateInscription: new Date().toISOString(),
        enService: false, sessionStart: null, tempsServiceTotal: 0, argentGenere: 0,
      }];
      await saveShared("mdt:users", usersData);
    }
    let pcData = pc;
    if (!pcData) { pcData = DEFAULT_PENAL_CODE; await saveShared("mdt:penalcode", pcData); }
    let rcData = rc;
    if (!rcData) { rcData = DEFAULT_RADIO_CODES; await saveShared("mdt:radiocodes", rcData); }
    setUsers(usersData); setPenalCode(pcData); setRadioCodes(rcData);
    setCitizens(ci); setReports(rp); setBolos(bl); setStock(st); setDispatch(dp);
    return usersData;
  }, []);

  useEffect(() => {
    (async () => {
      const usersData = await refreshAll();
      const auth = await loadPersonal("mdt:auth");
      if (auth) {
        const u = usersData.find((x) => x.matricule === auth.matricule);
        if (u) { setFaction(u.faction); setCurrentUser(u); setScreen("dashboard"); }
      }
      setBooting(false);
    })();
  }, [refreshAll]);

  // periodic poll so multiple users see shared changes
  useEffect(() => {
    const t = setInterval(refreshAll, 8000);
    return () => clearInterval(t);
  }, [refreshAll]);

  async function persistUsers(next) {
    setUsers(next);
    await saveShared("mdt:users", next);
  }
  function updateCurrentUserRef(next) {
    const me = next.find((u) => currentUser && u.matricule === currentUser.matricule);
    if (me) setCurrentUser(me);
  }

  async function handleLogin(matricule, password) {
    try {
      if (!matricule || !password) return "Merci de renseigner le matricule et le mot de passe.";
      const fresh = (await loadShared("mdt:users", users && users.length ? users : null)) || [];
      // Un compte Staff a accès à toutes les juridictions, peu importe celle sélectionnée à l'écran précédent.
      const u = fresh.find((x) => x.matricule === matricule && (x.faction === faction || x.grade === "Staff"));
      if (!u) return "Matricule introuvable. Vérifiez le matricule et la juridiction sélectionnée.";
      if (u.password !== password) return "Mot de passe incorrect.";
      setUsers(fresh);
      if (password === "0000") {
        setCurrentUser(u);
        setScreen("force-password");
        return null;
      }
      await savePersonal("mdt:auth", { matricule: u.matricule });
      setCurrentUser(u);
      setScreen("dashboard");
      return null;
    } catch (ex) {
      console.error("Erreur handleLogin:", ex);
      return "Erreur technique pendant la connexion : " + (ex?.message || String(ex));
    }
  }

  async function handleSetNewPassword(newPass) {
    const next = users.map((u) => u.matricule === currentUser.matricule ? { ...u, password: newPass } : u);
    await persistUsers(next);
    await savePersonal("mdt:auth", { matricule: currentUser.matricule });
    setCurrentUser(next.find((u) => u.matricule === currentUser.matricule));
    setScreen("dashboard");
  }

  async function handleLogout() {
    // stop service clock if active
    if (currentUser?.enService) {
      await toggleService();
    }
    await deletePersonal("mdt:auth");
    setCurrentUser(null); setFaction(null); setScreen("faction"); setTab("accueil");
  }

  async function toggleService() {
    const now = Date.now();
    const next = users.map((u) => {
      if (u.matricule !== currentUser.matricule) return u;
      if (!u.enService) {
        return { ...u, enService: true, sessionStart: now };
      } else {
        const elapsed = u.sessionStart ? (now - u.sessionStart) / 1000 : 0;
        return { ...u, enService: false, sessionStart: null, tempsServiceTotal: (u.tempsServiceTotal || 0) + elapsed };
      }
    });
    await persistUsers(next);
    updateCurrentUserRef(next);
  }

  const myGrade = currentUser ? gi(currentUser.grade) : -1;
  const isStaff = currentUser?.grade === "Staff";
  const canHighGrade = myGrade >= SERGENT; // dispatch/effectifs/stock reset/delete/roles
  const canAdjoint = myGrade >= ADJOINT || isStaff; // staff tab, recruit, edit penal code

  const scopedFaction = isStaff ? null : faction; // staff sees all factions
  const inScope = (item) => scopedFaction ? item.faction === scopedFaction : true;

  if (booting) {
    return (
      <div className="w-full h-full min-h-[500px] flex items-center justify-center bg-black font-mono text-cyan-400 text-sm">
        <div className="flex items-center gap-2 animate-pulse"><Shield size={16} /> Initialisation du terminal...</div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[600px] font-mono" style={{
      background: "radial-gradient(ellipse at top, #0a1218 0%, #030507 70%)",
      color: "#c8f4ff",
    }}>
      <style>{`
        @keyframes scan { 0% { background-position: 0 0; } 100% { background-position: 0 40px; } }
        .scanlines::before {
          content: ""; position: absolute; inset: 0; pointer-events: none;
          background: repeating-linear-gradient(0deg, rgba(0,217,255,0.025) 0px, rgba(0,217,255,0.025) 1px, transparent 1px, transparent 3px);
          animation: scan 3s linear infinite;
        }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: rgba(0,217,255,0.25); border-radius: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
      `}</style>

      {screen === "faction" && <FactionScreen onPick={(f) => { setFaction(f); setScreen("login"); }} />}
      {screen === "login" && (
        <LoginScreen
          faction={faction}
          onBack={() => setScreen("faction")}
          onLogin={handleLogin}
        />
      )}
      {screen === "force-password" && (
        <ForcePasswordScreen user={currentUser} onSubmit={handleSetNewPassword} />
      )}
      {screen === "dashboard" && currentUser && (
        <Dashboard
          tick={tick}
          faction={faction}
          currentUser={currentUser}
          users={users} setUsers={persistUsers}
          penalCode={penalCode} setPenalCode={(v) => { setPenalCode(v); saveShared("mdt:penalcode", v); }}
          radioCodes={radioCodes} setRadioCodes={(v) => { setRadioCodes(v); saveShared("mdt:radiocodes", v); }}
          citizens={citizens} setCitizens={(v) => { setCitizens(v); saveShared("mdt:citizens", v); }}
          reports={reports} setReports={(v) => { setReports(v); saveShared("mdt:reports", v); }}
          bolos={bolos} setBolos={(v) => { setBolos(v); saveShared("mdt:bolos", v); }}
          stock={stock} setStock={(v) => { setStock(v); saveShared("mdt:stock", v); }}
          dispatch={dispatch} setDispatch={(v) => { setDispatch(v); saveShared("mdt:dispatch", v); }}
          tab={tab} setTab={setTab}
          onLogout={handleLogout}
          toggleService={toggleService}
          canHighGrade={canHighGrade}
          canAdjoint={canAdjoint}
          isStaff={isStaff}
          inScope={inScope}
          refreshAll={refreshAll}
        />
      )}
    </div>
  );
}

/* ===================== ÉCRAN CHOIX FACTION ===================== */

function FactionScreen({ onPick }) {
  return (
    <div className="min-h-[600px] flex flex-col items-center justify-center p-8 relative overflow-hidden scanlines">
      <div className="text-center mb-10 relative z-10">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shield size={28} className="text-cyan-400" style={{ filter: "drop-shadow(0 0 8px #00d9ff)" }} />
          <h1 className="text-2xl tracking-[0.3em] font-bold text-cyan-300" style={{ textShadow: "0 0 20px rgba(0,217,255,0.6)" }}>
            M.D.T.
          </h1>
        </div>
        <p className="text-cyan-100/40 text-xs tracking-widest uppercase">Sélectionnez votre juridiction</p>
      </div>
      <div className="grid grid-cols-2 gap-4 max-w-md w-full relative z-10">
        {FACTIONS.map((f) => (
          <button
            key={f.id}
            onClick={() => onPick(f.id)}
            className="group relative p-5 rounded-lg border text-left transition-all duration-200 hover:-translate-y-1"
            style={{
              borderColor: `${f.color}40`,
              background: `linear-gradient(160deg, ${f.color}14, transparent)`,
            }}
          >
            <div className="text-[10px] tracking-widest uppercase opacity-50 mb-1" style={{ color: f.color }}>Accès</div>
            <div className="font-bold text-sm" style={{ color: f.color, textShadow: `0 0 12px ${f.color}80` }}>{f.name}</div>
            <ChevronRight size={14} className="absolute right-4 bottom-4 opacity-30 group-hover:opacity-100 transition-opacity" style={{ color: f.color }} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ===================== ÉCRAN LOGIN ===================== */

function LoginScreen({ faction, onBack, onLogin }) {
  const [matricule, setMatricule] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const color = factionColor(faction);

  async function submit(e) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const res = await onLogin(matricule.trim(), password);
      if (res) setErr(res);
    } catch (ex) {
      console.error("Erreur submit login:", ex);
      setErr("Erreur inattendue : " + (ex?.message || String(ex)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-[600px] flex items-center justify-center p-8 scanlines relative overflow-hidden">
      <GlowPanel className="w-full max-w-sm p-6 relative z-10" style={{ borderColor: `${color}50` }}>
        <button onClick={onBack} className="text-[10px] uppercase tracking-widest text-cyan-100/40 hover:text-cyan-200 mb-4 flex items-center gap-1">
          <ChevronRight size={12} className="rotate-180" /> Changer de juridiction
        </button>
        <div className="mb-5">
          <div className="text-[10px] uppercase tracking-widest opacity-50" style={{ color }}>Terminal d'accès</div>
          <div className="text-lg font-bold" style={{ color, textShadow: `0 0 14px ${color}70` }}>{factionName(faction)}</div>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <Field label="Matricule">
            <input className={inputCls} value={matricule} onChange={(e) => setMatricule(e.target.value)} placeholder="0001" autoFocus />
          </Field>
          <Field label="Mot de passe">
            <div className="relative">
              <input className={inputCls + " w-full pr-8"} type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-2 top-1/2 -translate-y-1/2 text-cyan-100/40 hover:text-cyan-200">
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </Field>
          {err && <div className="text-[11px] text-red-400 flex items-center gap-1"><AlertTriangle size={12} /> {err}</div>}
          <Btn type="submit" disabled={busy} className="justify-center mt-1">
            <Lock size={12} /> {busy ? "Connexion..." : "Se connecter"}
          </Btn>
        </form>
        <p className="text-[10px] text-cyan-100/25 mt-4 leading-relaxed">
          Nouvelle recrue ? Un gradé (Adjoint du Chef+) doit créer votre compte via l'onglet Staff.
          Mot de passe temporaire : <span className="text-cyan-300/50">0000</span>
        </p>
        <div className="mt-3 pt-3 border-t border-cyan-500/10 text-[10px] text-cyan-100/30 leading-relaxed">
          Premier accès au site (compte Direction) :<br />
          Matricule <span className="text-cyan-300/60">{DEFAULT_STAFF_MATRICULE}</span> · Mot de passe <span className="text-cyan-300/60">{DEFAULT_STAFF_PASSWORD}</span>
        </div>
      </GlowPanel>
    </div>
  );
}

function ForcePasswordScreen({ user, onSubmit }) {
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  const [err, setErr] = useState("");
  function submit(e) {
    e.preventDefault();
    if (p1.length < 4) return setErr("4 caractères minimum.");
    if (p1 !== p2) return setErr("Les mots de passe ne correspondent pas.");
    onSubmit(p1);
  }
  return (
    <div className="min-h-[600px] flex items-center justify-center p-8 scanlines">
      <GlowPanel className="w-full max-w-sm p-6">
        <div className="text-[10px] uppercase tracking-widest text-cyan-300/60 mb-1">Première connexion</div>
        <div className="text-sm text-cyan-100/70 mb-4">Bienvenue {user.prenom} {user.nom}. Choisissez votre mot de passe définitif.</div>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <Field label="Nouveau mot de passe">
            <input className={inputCls} type="password" value={p1} onChange={(e) => setP1(e.target.value)} autoFocus />
          </Field>
          <Field label="Confirmer">
            <input className={inputCls} type="password" value={p2} onChange={(e) => setP2(e.target.value)} />
          </Field>
          {err && <div className="text-[11px] text-red-400">{err}</div>}
          <Btn type="submit" variant="accent" className="justify-center mt-1"><Check size={12} /> Valider</Btn>
        </form>
      </GlowPanel>
    </div>
  );
}

/* ===================== DASHBOARD ===================== */

function Dashboard(props) {
  const { faction, currentUser, tab, setTab, onLogout, toggleService, canHighGrade, canAdjoint, isStaff, tick, refreshAll } = props;
  const color = factionColor(faction);

  const NAV = [
    { id: "accueil", label: "Accueil", icon: Home, show: true },
    { id: "citoyens", label: "Citoyens", icon: Users, show: true },
    { id: "penal", label: "Code Pénal", icon: BookOpen, show: true },
    { id: "rapports", label: "Rapports", icon: FileText, show: true },
    { id: "bolo", label: "Recherchés", icon: Siren, show: true },
    { id: "effectifs", label: "Effectifs & Dispatch", icon: Car, show: true },
    { id: "stock", label: "Stock & Saisies", icon: Package, show: true },
    { id: "radio", label: "Codes Radio", icon: Radio, show: true },
    { id: "staff", label: "Staff", icon: Shield, show: canAdjoint },
  ];

  const liveElapsed = currentUser.enService && currentUser.sessionStart
    ? (Date.now() - currentUser.sessionStart) / 1000 : 0;
  const totalService = (currentUser.tempsServiceTotal || 0) + liveElapsed;

  return (
    <div className="flex min-h-[600px]">
      {/* SIDEBAR */}
      <div className="w-56 shrink-0 border-r border-cyan-500/10 p-3 flex flex-col gap-1" style={{ background: "rgba(0,0,0,0.35)" }}>
        <div className="px-2 py-3 mb-2">
          <div className="flex items-center gap-2">
            <Shield size={18} style={{ color, filter: `drop-shadow(0 0 6px ${color})` }} />
            <div>
              <div className="text-xs font-bold tracking-widest" style={{ color }}>M.D.T.</div>
              <div className="text-[9px] text-cyan-100/40 uppercase tracking-wide">{isStaff ? "Toutes juridictions" : factionName(faction)}</div>
            </div>
          </div>
        </div>
        {NAV.filter((n) => n.show).map((n) => (
          <button
            key={n.id}
            onClick={() => setTab(n.id)}
            className="flex items-center gap-2 px-2.5 py-2 rounded text-xs uppercase tracking-wide transition-colors"
            style={tab === n.id
              ? { background: `${color}1f`, color, boxShadow: `inset 2px 0 0 ${color}` }
              : { color: "rgba(200,244,255,0.4)" }}
          >
            <n.icon size={13} /> {n.label}
          </button>
        ))}
        <div className="flex-1" />
        <button onClick={refreshAll} className="flex items-center gap-2 px-2.5 py-2 rounded text-[10px] uppercase tracking-wide text-cyan-100/30 hover:text-cyan-100/60">
          <RefreshCw size={12} /> Synchroniser
        </button>
        <button onClick={onLogout} className="flex items-center gap-2 px-2.5 py-2 rounded text-xs uppercase tracking-wide text-red-400/70 hover:text-red-300">
          <LogOut size={13} /> Déconnexion
        </button>
      </div>

      {/* MAIN */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPBAR */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-cyan-500/10">
          <div>
            <div className="text-sm font-bold text-cyan-100">{currentUser.prenom} {currentUser.nom}</div>
            <div className="text-[10px] uppercase tracking-widest" style={{ color }}>{currentUser.grade} · Matricule {currentUser.matricule}</div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[9px] uppercase tracking-widest text-cyan-100/30">Temps de service</div>
              <div className="text-xs text-cyan-200 flex items-center gap-1 justify-end"><Clock size={11} /> {fmtDur(totalService)}</div>
            </div>
            <Btn onClick={toggleService} variant={currentUser.enService ? "danger" : "accent"}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: currentUser.enService ? "#ff3d6e" : "#39ff88", boxShadow: `0 0 6px ${currentUser.enService ? "#ff3d6e" : "#39ff88"}` }} />
              {currentUser.enService ? "En service" : "Hors service"}
            </Btn>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5">
          {tab === "accueil" && <AccueilTab {...props} />}
          {tab === "citoyens" && <CitoyensTab {...props} />}
          {tab === "penal" && <PenalTab {...props} />}
          {tab === "rapports" && <RapportsTab {...props} />}
          {tab === "bolo" && <BoloTab {...props} />}
          {tab === "effectifs" && <EffectifsTab {...props} />}
          {tab === "stock" && <StockTab {...props} />}
          {tab === "radio" && <RadioTab {...props} />}
          {tab === "staff" && canAdjoint && <StaffTab {...props} />}
        </div>
      </div>
    </div>
  );
}

/* ===================== ACCUEIL ===================== */

function AccueilTab({ users, citizens, reports, bolos, stock, faction, inScope, currentUser, color }) {
  const c = factionColor(faction);
  const scoped = (arr) => arr.filter(inScope);
  const enService = users.filter((u) => inScope(u) && u.enService).length;
  const stats = [
    { label: "Effectifs en service", value: enService, icon: Users },
    { label: "Citoyens enregistrés", value: scoped(citizens).length, icon: Users },
    { label: "Rapports déposés", value: scoped(reports).length, icon: FileText },
    { label: "Avis de recherche actifs", value: scoped(bolos).length, icon: Siren },
    { label: "Saisies en stock", value: scoped(stock).length, icon: Package },
  ];
  return (
    <div>
      <h2 className="text-sm uppercase tracking-widest mb-4" style={{ color: c }}>Tableau de bord</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {stats.map((s) => (
          <GlowPanel key={s.label} className="p-3">
            <s.icon size={14} className="text-cyan-400/60 mb-2" />
            <div className="text-xl font-bold text-cyan-100">{s.value}</div>
            <div className="text-[10px] uppercase tracking-wide text-cyan-100/40">{s.label}</div>
          </GlowPanel>
        ))}
      </div>
      <GlowPanel className="mt-4 p-4">
        <div className="text-xs uppercase tracking-widest text-cyan-300/60 mb-2">Derniers rapports</div>
        <div className="flex flex-col divide-y divide-cyan-500/10">
          {scoped(reports).slice(-5).reverse().map((r) => (
            <div key={r.id} className="py-2 text-xs flex justify-between text-cyan-100/70">
              <span>{r.type} — {r.cible || "N/A"} <span className="text-cyan-100/30">par {r.auteur}</span></span>
              <span className="text-cyan-100/30">{new Date(r.date).toLocaleString("fr-FR")}</span>
            </div>
          ))}
          {scoped(reports).length === 0 && <div className="text-cyan-100/30 text-xs py-2">Aucun rapport.</div>}
        </div>
      </GlowPanel>
    </div>
  );
}

/* ===================== CITOYENS ===================== */

function emptyCitizen(faction) {
  return { id: uid(), faction, nom: "", prenom: "", telephone: "", lieuNaissance: "", photo: "", permis: "", casier: [] };
}

function CitoyensTab({ citizens, setCitizens, faction, inScope, canHighGrade, isStaff }) {
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [casierInput, setCasierInput] = useState("");

  const list = citizens.filter(inScope).filter((c) =>
    (c.nom + " " + c.prenom + " " + c.telephone).toLowerCase().includes(q.toLowerCase())
  );

  function save() {
    const exists = citizens.some((c) => c.id === editing.id);
    setCitizens(exists ? citizens.map((c) => c.id === editing.id ? editing : c) : [...citizens, editing]);
    setEditing(null);
  }
  function del(id) {
    setCitizens(citizens.filter((c) => c.id !== id));
    if (openId === id) setOpenId(null);
  }
  function addCasier(c) {
    if (!casierInput.trim()) return;
    const next = { ...c, casier: [...(c.casier || []), casierInput.trim()] };
    setCitizens(citizens.map((x) => x.id === c.id ? next : x));
    setCasierInput("");
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-3">
        <h2 className="text-sm uppercase tracking-widest text-cyan-300/70">Fiches citoyens {isStaff && <span className="text-cyan-100/30">(toutes juridictions)</span>}</h2>
        <Btn onClick={() => setEditing(emptyCitizen(faction || citizens[0]?.faction))}><Plus size={12} /> Nouvelle fiche</Btn>
      </div>
      <div className="relative mb-4 max-w-sm">
        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-cyan-100/30" />
        <input className={inputCls + " w-full pl-8"} placeholder="Rechercher nom, prénom, téléphone..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {list.map((c) => (
          <GlowPanel key={c.id} className="p-3">
            <div className="flex gap-3">
              {c.photo ? <img src={c.photo} alt="" className="w-14 h-14 rounded object-cover border border-cyan-500/20" /> : <div className="w-14 h-14 rounded bg-cyan-500/5 border border-cyan-500/20 flex items-center justify-center text-cyan-100/20"><Users size={18} /></div>}
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm text-cyan-100">{c.prenom} {c.nom}</div>
                <div className="text-[11px] text-cyan-100/40">📞 {c.telephone || "—"} · Né(e) à {c.lieuNaissance || "—"}</div>
                <div className="text-[11px] mt-1">
                  {(c.casier || []).length > 0
                    ? <span className="text-red-400/80">⚠ {c.casier.length} mention(s) au casier</span>
                    : <span className="text-emerald-400/70">Casier vierge</span>}
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <button onClick={() => setOpenId(openId === c.id ? null : c.id)} className="text-cyan-100/40 hover:text-cyan-200"><ChevronRight size={14} className={openId === c.id ? "rotate-90 transition-transform" : "transition-transform"} /></button>
                <button onClick={() => setEditing(c)} className="text-cyan-100/40 hover:text-cyan-200"><Pencil size={12} /></button>
                {canHighGrade && <button onClick={() => del(c.id)} className="text-red-400/40 hover:text-red-300"><Trash2 size={12} /></button>}
              </div>
            </div>
            {openId === c.id && (
              <div className="mt-3 pt-3 border-t border-cyan-500/10 text-xs">
                {c.permis && <div className="mb-2"><div className="text-cyan-100/30 text-[10px] uppercase mb-1">Permis / Pièce d'identité</div><img src={c.permis} alt="" className="max-h-24 rounded border border-cyan-500/20" /></div>}
                <div className="text-cyan-100/30 text-[10px] uppercase mb-1">Casier judiciaire</div>
                <ul className="space-y-1 mb-2">
                  {(c.casier || []).map((e, i) => <li key={i} className="text-red-300/70 text-[11px]">• {e}</li>)}
                  {(c.casier || []).length === 0 && <li className="text-cyan-100/25 text-[11px]">Aucune mention.</li>}
                </ul>
                <div className="flex gap-2">
                  <input className={inputCls + " flex-1"} placeholder="Ajouter une mention (infraction, date...)" value={casierInput} onChange={(e) => setCasierInput(e.target.value)} />
                  <Btn onClick={() => addCasier(c)} variant="ghost"><Plus size={11} /></Btn>
                </div>
              </div>
            )}
          </GlowPanel>
        ))}
        {list.length === 0 && <div className="text-cyan-100/30 text-xs">Aucune fiche citoyen.</div>}
      </div>

      {editing && (
        <Modal onClose={() => setEditing(null)} title="Fiche citoyen">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nom"><input className={inputCls} value={editing.nom} onChange={(e) => setEditing({ ...editing, nom: e.target.value })} /></Field>
            <Field label="Prénom"><input className={inputCls} value={editing.prenom} onChange={(e) => setEditing({ ...editing, prenom: e.target.value })} /></Field>
            <Field label="Numéro de téléphone"><input className={inputCls} value={editing.telephone} onChange={(e) => setEditing({ ...editing, telephone: e.target.value })} /></Field>
            <Field label="Lieu de naissance"><input className={inputCls} value={editing.lieuNaissance} onChange={(e) => setEditing({ ...editing, lieuNaissance: e.target.value })} /></Field>
            <Field label="Photo (URL image)"><input className={inputCls} value={editing.photo} onChange={(e) => setEditing({ ...editing, photo: e.target.value })} placeholder="https://..." /></Field>
            <Field label="Permis / carte d'identité (URL image)"><input className={inputCls} value={editing.permis} onChange={(e) => setEditing({ ...editing, permis: e.target.value })} placeholder="https://..." /></Field>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="ghost" onClick={() => setEditing(null)}>Annuler</Btn>
            <Btn variant="accent" onClick={save}><Check size={12} /> Enregistrer</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ===================== CODE PÉNAL ===================== */

function PenalTab({ penalCode, setPenalCode, canAdjoint }) {
  const cats = [...new Set(penalCode.map((p) => p.cat))];
  const [activeCat, setActiveCat] = useState(cats[0]);
  const [editing, setEditing] = useState(null);
  const [q, setQ] = useState("");

  const list = penalCode.filter((p) => p.cat === activeCat && p.desc.toLowerCase().includes(q.toLowerCase()));

  function save() {
    const exists = penalCode.some((p) => p.id === editing.id);
    setPenalCode(exists ? penalCode.map((p) => p.id === editing.id ? editing : p) : [...penalCode, editing]);
    setEditing(null);
  }
  function del(id) { setPenalCode(penalCode.filter((p) => p.id !== id)); }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm uppercase tracking-widest text-cyan-300/70">Code pénal</h2>
        {canAdjoint && <Btn onClick={() => setEditing({ id: uid(), cat: activeCat, desc: "", amount: 0 })}><Plus size={12} /> Ajouter un article</Btn>}
      </div>
      <div className="flex flex-wrap gap-2 mb-3">
        {cats.map((c) => (
          <button key={c} onClick={() => setActiveCat(c)} className="px-3 py-1 rounded text-[11px] uppercase tracking-wide border" style={activeCat === c ? { background: "rgba(0,217,255,0.15)", borderColor: "#00d9ff", color: "#7fe9ff" } : { borderColor: "rgba(255,255,255,0.1)", color: "rgba(200,244,255,0.4)" }}>{c}</button>
        ))}
      </div>
      <input className={inputCls + " w-full max-w-sm mb-3"} placeholder="Rechercher un article..." value={q} onChange={(e) => setQ(e.target.value)} />
      <GlowPanel className="divide-y divide-cyan-500/10">
        {list.map((p) => (
          <div key={p.id} className="flex items-center justify-between px-3 py-2 text-sm">
            <span className="text-cyan-100/80">{p.desc}</span>
            <div className="flex items-center gap-3">
              <span className="text-emerald-400 font-bold text-xs">{fmt$(p.amount)}</span>
              {canAdjoint && <>
                <button onClick={() => setEditing(p)} className="text-cyan-100/30 hover:text-cyan-200"><Pencil size={12} /></button>
                <button onClick={() => del(p.id)} className="text-red-400/30 hover:text-red-300"><Trash2 size={12} /></button>
              </>}
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="text-cyan-100/30 text-xs px-3 py-3">Aucun article.</div>}
      </GlowPanel>

      {editing && (
        <Modal onClose={() => setEditing(null)} title="Article du code pénal">
          <div className="flex flex-col gap-3">
            <Field label="Catégorie">
              <select className={inputCls} value={editing.cat} onChange={(e) => setEditing({ ...editing, cat: e.target.value })}>
                {cats.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Description de l'infraction"><input className={inputCls} value={editing.desc} onChange={(e) => setEditing({ ...editing, desc: e.target.value })} /></Field>
            <Field label="Montant de l'amende ($)"><input type="number" className={inputCls} value={editing.amount} onChange={(e) => setEditing({ ...editing, amount: Number(e.target.value) })} /></Field>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="ghost" onClick={() => setEditing(null)}>Annuler</Btn>
            <Btn variant="accent" onClick={save}><Check size={12} /> Enregistrer</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ===================== RAPPORTS ===================== */

function RapportsTab({ reports, setReports, penalCode, users, setUsers, currentUser, faction, inScope, canHighGrade }) {
  const [editing, setEditing] = useState(null);
  const REPORT_TYPES = ["PV / Amende", "Rapport d'arrestation", "Rapport d'intervention"];

  function newReport() {
    setEditing({ id: uid(), faction, type: REPORT_TYPES[0], cible: "", description: "", articles: [], photo1: "", photo2: "", date: new Date().toISOString(), auteur: currentUser.matricule });
  }
  function toggleArticle(a) {
    const has = editing.articles.some((x) => x.id === a.id);
    setEditing({ ...editing, articles: has ? editing.articles.filter((x) => x.id !== a.id) : [...editing.articles, a] });
  }
  function totalAmount(r) { return (r.articles || []).reduce((s, a) => s + Number(a.amount || 0), 0); }

  function save() {
    setReports([...reports, editing]);
    const amount = totalAmount(editing);
    if (amount > 0) {
      setUsers(users.map((u) => u.matricule === currentUser.matricule ? { ...u, argentGenere: (u.argentGenere || 0) + amount } : u));
    }
    setEditing(null);
  }
  function del(id) { setReports(reports.filter((r) => r.id !== id)); }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm uppercase tracking-widest text-cyan-300/70">Rapports & PV</h2>
        <Btn onClick={newReport}><Plus size={12} /> Nouveau rapport</Btn>
      </div>
      <div className="flex flex-col gap-3">
        {reports.filter(inScope).slice().reverse().map((r) => (
          <GlowPanel key={r.id} className="p-3">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-xs uppercase tracking-wide" style={{ color: factionColor(r.faction) }}>{r.type}</div>
                <div className="font-bold text-sm text-cyan-100">{r.cible || "Cible non renseignée"}</div>
                <div className="text-[11px] text-cyan-100/40">{new Date(r.date).toLocaleString("fr-FR")} · Agent {r.auteur}</div>
              </div>
              <div className="flex items-center gap-2">
                {totalAmount(r) > 0 && <span className="text-emerald-400 font-bold text-xs">{fmt$(totalAmount(r))}</span>}
                {canHighGrade && <button onClick={() => del(r.id)} className="text-red-400/40 hover:text-red-300"><Trash2 size={12} /></button>}
              </div>
            </div>
            {r.description && <p className="text-[12px] text-cyan-100/60 mt-2">{r.description}</p>}
            {r.articles?.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{r.articles.map((a) => <span key={a.id} className="text-[10px] bg-red-500/10 border border-red-500/20 text-red-300/80 px-1.5 py-0.5 rounded">{a.desc}</span>)}</div>}
            {(r.photo1 || r.photo2) && <div className="flex gap-2 mt-2">
              {r.photo1 && <img src={r.photo1} className="w-16 h-16 rounded object-cover border border-cyan-500/20" alt="" />}
              {r.photo2 && <img src={r.photo2} className="w-16 h-16 rounded object-cover border border-cyan-500/20" alt="" />}
            </div>}
          </GlowPanel>
        ))}
        {reports.filter(inScope).length === 0 && <div className="text-cyan-100/30 text-xs">Aucun rapport.</div>}
      </div>

      {editing && (
        <Modal onClose={() => setEditing(null)} title="Nouveau rapport" wide>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Field label="Type de rapport">
              <select className={inputCls} value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })}>
                {REPORT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Cible / citoyen concerné"><input className={inputCls} value={editing.cible} onChange={(e) => setEditing({ ...editing, cible: e.target.value })} /></Field>
            <Field label="Photo de la personne (URL)"><input className={inputCls} value={editing.photo1} onChange={(e) => setEditing({ ...editing, photo1: e.target.value })} /></Field>
            <Field label="Permis / carte d'identité (URL)"><input className={inputCls} value={editing.photo2} onChange={(e) => setEditing({ ...editing, photo2: e.target.value })} /></Field>
          </div>
          <Field label="Description des faits">
            <textarea className={inputCls + " w-full min-h-[70px]"} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </Field>
          <div className="mt-3">
            <div className="text-[11px] uppercase tracking-wider text-cyan-300/60 mb-1.5">Articles retenus (code pénal)</div>
            <div className="max-h-40 overflow-auto border border-cyan-500/15 rounded p-2 flex flex-col gap-1">
              {penalCode.map((a) => (
                <label key={a.id} className="flex items-center gap-2 text-[11px] text-cyan-100/70">
                  <input type="checkbox" checked={editing.articles.some((x) => x.id === a.id)} onChange={() => toggleArticle(a)} />
                  {a.desc} <span className="text-emerald-400/70">{fmt$(a.amount)}</span>
                </label>
              ))}
            </div>
            <div className="text-right text-xs mt-1 text-emerald-400 font-bold">Total : {fmt$(totalAmount(editing))}</div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="ghost" onClick={() => setEditing(null)}>Annuler</Btn>
            <Btn variant="accent" onClick={save}><Check size={12} /> Déposer le rapport</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ===================== BOLO ===================== */

function BoloTab({ bolos, setBolos, faction, inScope, canHighGrade }) {
  const [editing, setEditing] = useState(null);
  function save() { setBolos([...bolos, editing]); setEditing(null); }
  function del(id) { setBolos(bolos.filter((b) => b.id !== id)); }
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm uppercase tracking-widest text-cyan-300/70">Avis de recherche</h2>
        <Btn onClick={() => setEditing({ id: uid(), faction, nom: "", description: "", photo: "", date: new Date().toISOString() })}><Plus size={12} /> Nouvel avis</Btn>
      </div>
      <div className="grid md:grid-cols-3 gap-3">
        {bolos.filter(inScope).map((b) => (
          <GlowPanel key={b.id} className="p-3" style={{ borderColor: "rgba(255,61,110,0.35)" }}>
            {b.photo && <img src={b.photo} className="w-full h-28 object-cover rounded mb-2 border border-red-500/20" alt="" />}
            <div className="text-[10px] uppercase tracking-wide text-red-400/70">Recherché</div>
            <div className="font-bold text-sm text-cyan-100">{b.nom}</div>
            <p className="text-[11px] text-cyan-100/50 mt-1">{b.description}</p>
            <div className="flex justify-between items-center mt-2">
              <span className="text-[10px] text-cyan-100/30">{new Date(b.date).toLocaleDateString("fr-FR")}</span>
              {canHighGrade && <button onClick={() => del(b.id)} className="text-red-400/40 hover:text-red-300"><Trash2 size={12} /></button>}
            </div>
          </GlowPanel>
        ))}
        {bolos.filter(inScope).length === 0 && <div className="text-cyan-100/30 text-xs">Aucun avis de recherche actif.</div>}
      </div>
      {editing && (
        <Modal onClose={() => setEditing(null)} title="Nouvel avis de recherche">
          <div className="flex flex-col gap-3">
            <Field label="Nom de la personne recherchée"><input className={inputCls} value={editing.nom} onChange={(e) => setEditing({ ...editing, nom: e.target.value })} /></Field>
            <Field label="Photo (URL)"><input className={inputCls} value={editing.photo} onChange={(e) => setEditing({ ...editing, photo: e.target.value })} /></Field>
            <Field label="Motif / description"><textarea className={inputCls + " min-h-[60px]"} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="ghost" onClick={() => setEditing(null)}>Annuler</Btn>
            <Btn variant="danger" onClick={save}><Siren size={12} /> Émettre l'avis</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ===================== EFFECTIFS & DISPATCH ===================== */

function EffectifsTab({ users, setUsers, dispatch, setDispatch, faction, inScope, canHighGrade, isStaff, currentUser }) {
  const [unitInput, setUnitInput] = useState({});
  const scopedUsers = users.filter(inScope);

  function changeGrade(matricule, grade) {
    setUsers(users.map((u) => u.matricule === matricule ? { ...u, grade } : u));
  }
  function assignUnit(matricule) {
    const unit = unitInput[matricule];
    if (!unit) return;
    const next = dispatch.filter((d) => d.matricule !== matricule);
    setDispatch([...next, { matricule, unit, faction }]);
  }
  function clearUnit(matricule) {
    setDispatch(dispatch.filter((d) => d.matricule !== matricule));
  }

  const units = {};
  dispatch.filter((d) => !faction || d.faction === faction).forEach((d) => {
    units[d.unit] = units[d.unit] || [];
    units[d.unit].push(d.matricule);
  });

  return (
    <div className="grid lg:grid-cols-2 gap-5">
      <div>
        <h2 className="text-sm uppercase tracking-widest text-cyan-300/70 mb-3">Effectifs {isStaff && "(toutes juridictions)"}</h2>
        <GlowPanel className="divide-y divide-cyan-500/10">
          {scopedUsers.map((u) => (
            <div key={u.matricule} className="flex items-center justify-between px-3 py-2 gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: u.enService ? "#39ff88" : "#555", boxShadow: u.enService ? "0 0 5px #39ff88" : "none" }} />
                <div>
                  <div className="text-xs text-cyan-100">{u.prenom} {u.nom} <span className="text-cyan-100/30">#{u.matricule}</span></div>
                  {isStaff && <div className="text-[9px] text-cyan-100/25">{factionName(u.faction)}</div>}
                </div>
              </div>
              {canHighGrade ? (
                <select className="bg-black/50 border border-cyan-500/20 rounded px-1.5 py-1 text-[10px] text-cyan-200" value={u.grade} onChange={(e) => changeGrade(u.matricule, e.target.value)}>
                  {GRADES.map((g) => <option key={g}>{g}</option>)}
                </select>
              ) : <span className="text-[10px] text-cyan-300/60">{u.grade}</span>}
            </div>
          ))}
        </GlowPanel>
      </div>

      <div>
        <h2 className="text-sm uppercase tracking-widest text-cyan-300/70 mb-3">Dispatch</h2>
        <GlowPanel className="p-3 mb-3">
          <div className="text-[10px] uppercase tracking-wide text-cyan-100/40 mb-2">Unités actives</div>
          {Object.keys(units).length === 0 && <div className="text-cyan-100/25 text-xs">Aucune unité assignée.</div>}
          {Object.entries(units).map(([unit, mats]) => (
            <div key={unit} className="flex items-center justify-between text-xs py-1">
              <span className="text-cyan-200 flex items-center gap-1.5"><Car size={12} /> {unit}</span>
              <span className="text-cyan-100/50">{mats.map((m) => "#" + m).join(", ")}</span>
            </div>
          ))}
        </GlowPanel>
        {canHighGrade && (
          <GlowPanel className="p-3">
            <div className="text-[10px] uppercase tracking-wide text-cyan-100/40 mb-2">Assigner un véhicule</div>
            {scopedUsers.filter((u) => u.enService).map((u) => (
              <div key={u.matricule} className="flex items-center gap-2 mb-1.5">
                <span className="text-[11px] text-cyan-100/70 w-32 truncate">#{u.matricule} {u.prenom}</span>
                <input className={inputCls + " flex-1 py-1 text-[11px]"} placeholder="Unité (ex: Unité-12)" value={unitInput[u.matricule] || ""} onChange={(e) => setUnitInput({ ...unitInput, [u.matricule]: e.target.value })} />
                <Btn variant="ghost" onClick={() => assignUnit(u.matricule)}><Check size={11} /></Btn>
                <Btn variant="ghost" onClick={() => clearUnit(u.matricule)}><X size={11} /></Btn>
              </div>
            ))}
            {scopedUsers.filter((u) => u.enService).length === 0 && <div className="text-cyan-100/25 text-xs">Personne en service.</div>}
          </GlowPanel>
        )}
      </div>
    </div>
  );
}

/* ===================== STOCK & SAISIES ===================== */

function StockTab({ stock, setStock, faction, inScope, canHighGrade, currentUser }) {
  const [editing, setEditing] = useState(null);
  function save() { setStock([...stock, editing]); setEditing(null); }
  function reset() { if (confirm("Vider tout le stock (livraison à la base militaire) ?")) setStock(stock.filter((s) => !inScope(s))); }
  const list = stock.filter(inScope);
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm uppercase tracking-widest text-cyan-300/70">Stock & saisies</h2>
        <div className="flex gap-2">
          <Btn onClick={() => setEditing({ id: uid(), faction, type: "", quantite: "", agent: currentUser.matricule, date: new Date().toISOString() })}><Plus size={12} /> Nouvelle saisie</Btn>
          {canHighGrade && <Btn variant="danger" onClick={reset}><Trash2 size={12} /> Vider le stock</Btn>}
        </div>
      </div>
      <GlowPanel className="divide-y divide-cyan-500/10">
        {list.map((s) => (
          <div key={s.id} className="flex items-center justify-between px-3 py-2 text-xs">
            <div>
              <span className="text-cyan-100">{s.type}</span> <span className="text-cyan-100/40">× {s.quantite}</span>
            </div>
            <div className="text-cyan-100/30">Agent #{s.agent} · {new Date(s.date).toLocaleDateString("fr-FR")}</div>
          </div>
        ))}
        {list.length === 0 && <div className="text-cyan-100/30 text-xs px-3 py-3">Stock vide.</div>}
      </GlowPanel>
      {editing && (
        <Modal onClose={() => setEditing(null)} title="Nouvelle saisie">
          <div className="flex flex-col gap-3">
            <Field label="Objet / substance saisie"><input className={inputCls} value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })} /></Field>
            <Field label="Quantité"><input className={inputCls} value={editing.quantite} onChange={(e) => setEditing({ ...editing, quantite: e.target.value })} /></Field>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="ghost" onClick={() => setEditing(null)}>Annuler</Btn>
            <Btn variant="accent" onClick={save}><Check size={12} /> Enregistrer</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ===================== CODES RADIO ===================== */

function RadioTab({ radioCodes, setRadioCodes }) {
  const [editing, setEditing] = useState(null);
  function save() {
    const exists = radioCodes.some((r) => r.code === editing.origCode);
    const next = radioCodes.filter((r) => r.code !== editing.origCode);
    setRadioCodes([...next, { code: editing.code, desc: editing.desc }].sort((a, b) => a.code.localeCompare(b.code, "fr", { numeric: true })));
    setEditing(null);
  }
  function del(code) { setRadioCodes(radioCodes.filter((r) => r.code !== code)); }
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm uppercase tracking-widest text-cyan-300/70">Codes radio</h2>
        <Btn onClick={() => setEditing({ code: "", desc: "", origCode: null })}><Plus size={12} /> Ajouter un code</Btn>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2">
        {radioCodes.map((r) => (
          <GlowPanel key={r.code} className="p-2.5 flex items-center justify-between">
            <div>
              <span className="font-bold text-cyan-300 text-xs">{r.code}</span>
              <span className="text-cyan-100/50 text-[11px] ml-2">{r.desc}</span>
            </div>
            <div className="flex gap-1.5">
              <button onClick={() => setEditing({ ...r, origCode: r.code })} className="text-cyan-100/30 hover:text-cyan-200"><Pencil size={11} /></button>
              <button onClick={() => del(r.code)} className="text-red-400/30 hover:text-red-300"><Trash2 size={11} /></button>
            </div>
          </GlowPanel>
        ))}
      </div>
      {editing && (
        <Modal onClose={() => setEditing(null)} title="Code radio">
          <div className="flex flex-col gap-3">
            <Field label="Code"><input className={inputCls} value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value })} /></Field>
            <Field label="Signification"><input className={inputCls} value={editing.desc} onChange={(e) => setEditing({ ...editing, desc: e.target.value })} /></Field>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="ghost" onClick={() => setEditing(null)}>Annuler</Btn>
            <Btn variant="accent" onClick={save}><Check size={12} /> Enregistrer</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ===================== STAFF ===================== */

function StaffTab({ users, setUsers, isStaff, currentUser, tick }) {
  const [openMat, setOpenMat] = useState(null);
  const [recruiting, setRecruiting] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [err, setErr] = useState("");

  function liveService(u) {
    const live = u.enService && u.sessionStart ? (Date.now() - u.sessionStart) / 1000 : 0;
    return (u.tempsServiceTotal || 0) + live;
  }

  function startRecruit() {
    setErr("");
    setRecruiting({ matricule: "", nom: "", prenom: "", grade: "Rookie", faction: currentUser.faction });
  }
  function confirmRecruit() {
    if (!recruiting.matricule || !recruiting.nom || !recruiting.prenom) return setErr("Tous les champs sont requis.");
    if (users.some((u) => u.matricule === recruiting.matricule)) return setErr("Ce matricule est déjà utilisé.");
    const newUser = {
      matricule: recruiting.matricule, nom: recruiting.nom, prenom: recruiting.prenom,
      password: "0000", grade: recruiting.grade, faction: recruiting.faction,
      dateInscription: new Date().toISOString(), enService: false, sessionStart: null,
      tempsServiceTotal: 0, argentGenere: 0,
    };
    setUsers([...users, newUser]);
    setRecruiting(null);
  }
  function kick(matricule) {
    if (matricule === currentUser.matricule) return;
    if (confirm("Retirer cet agent définitivement ?")) setUsers(users.filter((u) => u.matricule !== matricule));
  }
  function saveEdit() {
    setUsers(users.map((u) => u.matricule === editingUser.matricule ? editingUser : u));
    setEditingUser(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm uppercase tracking-widest text-cyan-300/70">Panel Staff — Ressources humaines</h2>
        <Btn onClick={startRecruit}><UserPlus size={12} /> Recruter</Btn>
      </div>
      <GlowPanel className="divide-y divide-cyan-500/10">
        {users.map((u) => (
          <div key={u.matricule}>
            <div className="flex items-center justify-between px-3 py-2.5 cursor-pointer" onClick={() => setOpenMat(openMat === u.matricule ? null : u.matricule)}>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: u.enService ? "#39ff88" : "#555" }} />
                <div className="text-xs text-cyan-100">{u.prenom} {u.nom} <span className="text-cyan-100/30">#{u.matricule}</span></div>
                <span className="text-[10px] px-1.5 py-0.5 rounded border border-cyan-500/20 text-cyan-300/60">{u.grade}</span>
                <span className="text-[10px] text-cyan-100/30">{factionName(u.faction)}</span>
              </div>
              <ChevronRight size={13} className={"text-cyan-100/30 transition-transform " + (openMat === u.matricule ? "rotate-90" : "")} />
            </div>
            {openMat === u.matricule && (
              <div className="px-3 pb-3 grid grid-cols-2 gap-x-6 gap-y-1 text-[11px]">
                <div className="text-cyan-100/40">Mot de passe : <span className="text-cyan-200">{u.password}</span></div>
                <div className="text-cyan-100/40">Inscrit le : <span className="text-cyan-200">{new Date(u.dateInscription).toLocaleString("fr-FR")}</span></div>
                <div className="text-cyan-100/40">Temps de service total : <span className="text-cyan-200">{fmtDur(liveService(u))}</span></div>
                <div className="text-cyan-100/40">Argent généré (amendes) : <span className="text-emerald-400 font-bold">{fmt$(u.argentGenere)}</span></div>
                <div className="col-span-2 flex gap-2 mt-2">
                  <Btn variant="ghost" onClick={(e) => { e.stopPropagation(); setEditingUser(u); }}><Pencil size={11} /> Modifier</Btn>
                  <Btn variant="danger" onClick={(e) => { e.stopPropagation(); kick(u.matricule); }}><Trash2 size={11} /> Virer</Btn>
                </div>
              </div>
            )}
          </div>
        ))}
      </GlowPanel>

      {recruiting && (
        <Modal onClose={() => setRecruiting(null)} title="Recruter un agent">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Matricule"><input className={inputCls} value={recruiting.matricule} onChange={(e) => setRecruiting({ ...recruiting, matricule: e.target.value })} /></Field>
            <Field label="Grade">
              <select className={inputCls} value={recruiting.grade} onChange={(e) => setRecruiting({ ...recruiting, grade: e.target.value })}>
                {GRADES.filter((g) => g !== "Staff").map((g) => <option key={g}>{g}</option>)}
              </select>
            </Field>
            <Field label="Nom"><input className={inputCls} value={recruiting.nom} onChange={(e) => setRecruiting({ ...recruiting, nom: e.target.value })} /></Field>
            <Field label="Prénom"><input className={inputCls} value={recruiting.prenom} onChange={(e) => setRecruiting({ ...recruiting, prenom: e.target.value })} /></Field>
            <Field label="Faction">
              <select className={inputCls} value={recruiting.faction} onChange={(e) => setRecruiting({ ...recruiting, faction: e.target.value })}>
                {FACTIONS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </Field>
          </div>
          {err && <div className="text-[11px] text-red-400 mt-2">{err}</div>}
          <p className="text-[10px] text-cyan-100/30 mt-2">Mot de passe temporaire attribué : <span className="text-cyan-300/60">0000</span>. L'agent devra le changer à sa première connexion.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="ghost" onClick={() => setRecruiting(null)}>Annuler</Btn>
            <Btn variant="accent" onClick={confirmRecruit}><Check size={12} /> Créer le compte</Btn>
          </div>
        </Modal>
      )}

      {editingUser && (
        <Modal onClose={() => setEditingUser(null)} title="Modifier l'agent">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nom"><input className={inputCls} value={editingUser.nom} onChange={(e) => setEditingUser({ ...editingUser, nom: e.target.value })} /></Field>
            <Field label="Prénom"><input className={inputCls} value={editingUser.prenom} onChange={(e) => setEditingUser({ ...editingUser, prenom: e.target.value })} /></Field>
            <Field label="Grade">
              <select className={inputCls} value={editingUser.grade} onChange={(e) => setEditingUser({ ...editingUser, grade: e.target.value })}>
                {GRADES.map((g) => <option key={g}>{g}</option>)}
              </select>
            </Field>
            <Field label="Faction">
              <select className={inputCls} value={editingUser.faction} onChange={(e) => setEditingUser({ ...editingUser, faction: e.target.value })}>
                {FACTIONS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </Field>
            <Field label="Mot de passe"><input className={inputCls} value={editingUser.password} onChange={(e) => setEditingUser({ ...editingUser, password: e.target.value })} /></Field>
            <Field label="Argent généré ($)"><input type="number" className={inputCls} value={editingUser.argentGenere} onChange={(e) => setEditingUser({ ...editingUser, argentGenere: Number(e.target.value) })} /></Field>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="ghost" onClick={() => setEditingUser(null)}>Annuler</Btn>
            <Btn variant="accent" onClick={saveEdit}><Check size={12} /> Enregistrer</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ===================== MODAL ===================== */

function Modal({ children, onClose, title, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className={`w-full ${wide ? "max-w-xl" : "max-w-md"}`}>
        <GlowPanel className="p-5" style={{ borderColor: "rgba(0,217,255,0.4)", boxShadow: "0 0 40px rgba(0,217,255,0.15)" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs uppercase tracking-widest text-cyan-300">{title}</h3>
            <button onClick={onClose} className="text-cyan-100/40 hover:text-cyan-200"><X size={16} /></button>
          </div>
          {children}
        </GlowPanel>
      </div>
    </div>
  );
}
