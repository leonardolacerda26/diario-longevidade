import { useState, useEffect, useMemo } from "react";
import {
  Flame, Moon, Apple, HeartHandshake, Pill, Check, ChevronLeft, ChevronRight,
  Home, ClipboardList, BarChart3, Target, Sparkles, Pencil, Compass, Trash2
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend
} from "recharts";

// ---------- Helpers ----------
const todayKey = () => new Date().toISOString().slice(0, 10);

const formatDate = (key) => {
  const d = new Date(key + "T00:00:00");
  return d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
};

const dateKeyDaysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

const QUALITY_LABELS = ["Muito ruim", "Ruim", "Como esperado", "Acima do esperado", "Excelente"];

const PILLARS = [
  {
    id: "exercicio",
    label: "Exercício",
    icon: Flame,
    color: "#A35D3A",
    question: "Você se moveu hoje?",
    options: ["Não treinei", "Zona 2 (leve)", "Força", "Alta intensidade"],
    qualityQuestion: "Como foi a qualidade do treino?",
  },
  {
    id: "nutricao",
    label: "Nutrição",
    icon: Apple,
    color: "#7A8C5A",
    question: "Como foi sua alimentação?",
    options: ["Fora do plano", "Razoável", "Boa, com proteína", "Excelente"],
    qualityQuestion: "Como você avalia a qualidade geral da alimentação?",
  },
  {
    id: "sono",
    label: "Sono",
    icon: Moon,
    color: "#5C6B8C",
    question: "Quantas horas você dormiu?",
    options: ["Menos de 5h", "5-6h", "7-8h", "8h+"],
    qualityQuestion: "Como foi a qualidade do sono?",
  },
  {
    id: "emocional",
    label: "Saúde Emocional",
    icon: HeartHandshake,
    color: "#B8865B",
    question: "Como está sua mente hoje?",
    options: ["Sobrecarregado", "Cansado", "Equilibrado", "Tranquilo"],
    qualityQuestion: "Como você avalia seu equilíbrio emocional hoje?",
  },
  {
    id: "suplementos",
    label: "Suplementos",
    icon: Pill,
    color: "#8C7A6B",
    question: "Tomou seus suplementos/remédios?",
    options: ["Não", "Parcialmente", "Sim, todos"],
    qualityQuestion: "Quão consistente você foi com o protocolo?",
  },
];

const DEFAULT_GOALS = [
  { id: "subir-escadas", label: "Subir 4 lances de escada sem parar", target: 90, progress: 60 },
  { id: "carregar-peso", label: "Carregar 20kg de compras sem dor nas costas", target: 90, progress: 45 },
  { id: "levantar-do-chao", label: "Levantar do chão sem usar as mãos", target: 90, progress: 30 },
  { id: "caminhada-longa", label: "Caminhar 5km confortavelmente", target: 90, progress: 70 },
];

const DEFAULT_PILLAR_GOALS = {
  exercicio: 4.5,
  nutricao: 4,
  sono: 4.5,
  emocional: 4,
  suplementos: 4,
};

const RECORDS_KEY = "longevidade-registros";
const GOALS_KEY = "longevidade-metas";
const PILLAR_GOALS_KEY = "longevidade-metas-pilares";

export default function LongevidadeApp() {
  const [currentDate, setCurrentDate] = useState(todayKey());
  const [records, setRecords] = useState({});
  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [pillarGoals, setPillarGoals] = useState(DEFAULT_PILLAR_GOALS);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState("inicio");

  useEffect(() => {
    try {
      const r = localStorage.getItem(RECORDS_KEY);
      if (r) setRecords(JSON.parse(r));
    } catch (e) {}
    try {
      const g = localStorage.getItem(GOALS_KEY);
      if (g) setGoals(JSON.parse(g));
    } catch (e) {}
    try {
      const pg = localStorage.getItem(PILLAR_GOALS_KEY);
      if (pg) setPillarGoals(JSON.parse(pg));
    } catch (e) {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
    } catch (e) {
      console.error("Erro ao salvar registros:", e);
    }
  }, [records, loaded]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
    } catch (e) {
      console.error("Erro ao salvar metas:", e);
    }
  }, [goals, loaded]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(PILLAR_GOALS_KEY, JSON.stringify(pillarGoals));
    } catch (e) {
      console.error("Erro ao salvar metas dos pilares:", e);
    }
  }, [pillarGoals, loaded]);

  const dayData = records[currentDate] || {};

  const setAnswer = (pillarId, field, value) => {
    setRecords((prev) => ({
      ...prev,
      [currentDate]: {
        ...prev[currentDate],
        [pillarId]: {
          ...(prev[currentDate]?.[pillarId] || {}),
          [field]: value,
        },
      },
    }));
  };

  const completedCount = PILLARS.filter((p) => dayData[p.id]?.type !== undefined).length;

  const shiftDate = (deltaDays) => {
    const d = new Date(currentDate + "T00:00:00");
    d.setDate(d.getDate() + deltaDays);
    const newKey = d.toISOString().slice(0, 10);
    if (newKey <= todayKey()) setCurrentDate(newKey);
  };

  const streaks = useMemo(() => {
    const result = {};
    for (const pillar of PILLARS) {
      let streak = 0;
      for (let i = 0; i < 365; i++) {
        const key = dateKeyDaysAgo(i);
        const entry = records[key]?.[pillar.id];
        const isActive = entry?.type !== undefined && entry.type !== 0;
        if (isActive) {
          streak++;
        } else if (key === todayKey() && entry === undefined) {
          continue;
        } else {
          break;
        }
      }
      result[pillar.id] = streak;
    }
    return result;
  }, [records]);

  const weeklyStats = useMemo(() => {
    const last7 = Array.from({ length: 7 }, (_, i) => dateKeyDaysAgo(i));
    const prev7 = Array.from({ length: 7 }, (_, i) => dateKeyDaysAgo(i + 7));

    const sleepHoursIndex = { 0: 4, 1: 5.5, 2: 7.5, 3: 9 };
    const avgSleep = (days) => {
      const vals = days
        .map((d) => records[d]?.sono?.type)
        .filter((v) => v !== undefined)
        .map((t) => sleepHoursIndex[t]);
      if (vals.length === 0) return null;
      return vals.reduce((a, b) => a + b, 0) / vals.length;
    };

    return {
      last7,
      avgSleepThisWeek: avgSleep(last7),
      avgSleepLastWeek: avgSleep(prev7),
    };
  }, [records]);

  const pillarAverages = useMemo(() => {
    const last7 = Array.from({ length: 7 }, (_, i) => dateKeyDaysAgo(i));
    const result = {};
    for (const pillar of PILLARS) {
      const vals = last7
        .map((d) => records[d]?.[pillar.id]?.quality)
        .filter((v) => v !== undefined);
      result[pillar.id] = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    }
    return result;
  }, [records]);

  const historyDays = Array.from({ length: 14 }, (_, i) => dateKeyDaysAgo(i));

  if (!loaded) {
    return (
      <div style={styles.page}>
        <div style={styles.loading}>Carregando seu diário...</div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <style>{globalStyles}</style>

      <header style={styles.header}>
        <div>
          <p style={styles.eyebrow}>Diário de Longevidade</p>
          <h1 style={styles.title}>
            {view === "inicio" && "Bem-vindo de volta"}
            {view === "registro" && "Registro do dia"}
            {view === "historico" && "Sua evolução"}
            {view === "metas" && "Centenarian Decathlon"}
            {view === "comparativo" && "Onde estou vs. onde quero chegar"}
          </h1>
        </div>
        {view !== "metas" && view !== "comparativo" && <ProgressRing completed={completedCount} total={PILLARS.length} />}
      </header>

      <main style={{ paddingBottom: "90px" }}>
        {view === "inicio" && (
          <InicioView
            dayData={dayData}
            completedCount={completedCount}
            streaks={streaks}
            weeklyStats={weeklyStats}
            goals={goals}
            onGoToRegistro={() => setView("registro")}
          />
        )}

        {view === "registro" && (
          <>
            <div style={styles.dateNav}>
              <button onClick={() => shiftDate(-1)} style={styles.dateNavBtn} aria-label="Dia anterior">
                <ChevronLeft size={18} />
              </button>
              <span style={styles.dateLabel}>
                {currentDate === todayKey() ? "Hoje · " : ""}
                {formatDate(currentDate)}
              </span>
              <button
                onClick={() => shiftDate(1)}
                style={{
                  ...styles.dateNavBtn,
                  opacity: currentDate === todayKey() ? 0.3 : 1,
                  cursor: currentDate === todayKey() ? "default" : "pointer",
                }}
                disabled={currentDate === todayKey()}
                aria-label="Próximo dia"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <div style={styles.cardGrid}>
              {PILLARS.map((pillar) => (
                <PillarCard
                  key={pillar.id}
                  pillar={pillar}
                  entry={dayData[pillar.id] || {}}
                  streak={streaks[pillar.id]}
                  onSetAnswer={setAnswer}
                />
              ))}
            </div>
          </>
        )}

        {view === "historico" && <HistoricoView records={records} historyDays={historyDays} />}

        {view === "metas" && <MetasView goals={goals} setGoals={setGoals} />}

        {view === "comparativo" && (
          <ComparativoView pillarAverages={pillarAverages} pillarGoals={pillarGoals} setPillarGoals={setPillarGoals} />
        )}
      </main>

      <nav style={styles.bottomNav}>
        <NavButton icon={Home} label="Início" active={view === "inicio"} onClick={() => setView("inicio")} />
        <NavButton icon={ClipboardList} label="Registro" active={view === "registro"} onClick={() => setView("registro")} />
        <NavButton icon={BarChart3} label="Histórico" active={view === "historico"} onClick={() => setView("historico")} />
        <NavButton icon={Target} label="Metas" active={view === "metas"} onClick={() => setView("metas")} />
        <NavButton icon={Compass} label="Comparar" active={view === "comparativo"} onClick={() => setView("comparativo")} />
      </nav>
    </div>
  );
}

function NavButton({ icon: Icon, label, active, onClick }) {
  return (
    <button onClick={onClick} style={{ ...styles.navBtn, ...(active ? styles.navBtnActive : {}) }}>
      <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
      <span style={styles.navLabel}>{label}</span>
    </button>
  );
}

function ProgressRing({ completed, total }) {
  const radius = 26;
  const stroke = 5;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const progress = total === 0 ? 0 : completed / total;
  const offset = circumference - progress * circumference;

  return (
    <div style={styles.ringWrap}>
      <svg height={radius * 2} width={radius * 2}>
        <circle stroke="#E4DDD2" fill="transparent" strokeWidth={stroke} r={normalizedRadius} cx={radius} cy={radius} />
        <circle
          stroke="#7A8C5A"
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + " " + circumference}
          style={{ strokeDashoffset: offset, transition: "stroke-dashoffset 0.4s ease" }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          transform={`rotate(-90 ${radius} ${radius})`}
        />
      </svg>
      <span style={styles.ringText}>{completed}/{total}</span>
    </div>
  );
}

function InicioView({ dayData, completedCount, streaks, weeklyStats, goals, onGoToRegistro }) {
  const pending = PILLARS.filter((p) => dayData[p.id]?.type === undefined);
  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
  })();

  const sleepDelta =
    weeklyStats.avgSleepThisWeek !== null && weeklyStats.avgSleepLastWeek !== null
      ? weeklyStats.avgSleepThisWeek - weeklyStats.avgSleepLastWeek
      : null;

  const topStreak = Object.entries(streaks).sort((a, b) => b[1] - a[1])[0];
  const topStreakPillar = PILLARS.find((p) => p.id === topStreak?.[0]);

  const avgGoalProgress =
    goals.length > 0 ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length) : null;

  return (
    <div>
      <div style={styles.heroCard}>
        <p style={styles.heroGreeting}>{greeting}.</p>
        <p style={styles.heroText}>
          {completedCount === 0 && "Você ainda não registrou nada hoje. Que tal começar?"}
          {completedCount > 0 && completedCount < PILLARS.length &&
            `Você já completou ${completedCount} de ${PILLARS.length} pilares hoje. Faltam: ${pending.map((p) => p.label).join(", ")}.`}
          {completedCount === PILLARS.length && "Você completou todos os pilares hoje. Excelente trabalho."}
        </p>
        {completedCount < PILLARS.length && (
          <button onClick={onGoToRegistro} style={styles.heroBtn}>
            Ir para o registro
          </button>
        )}
      </div>

      <h3 style={styles.sectionTitle}>Sequências ativas</h3>
      <div style={styles.streakGrid}>
        {PILLARS.map((p) => {
          const Icon = p.icon;
          const streak = streaks[p.id] || 0;
          return (
            <div key={p.id} style={styles.streakCard}>
              <div style={{ ...styles.iconWrap, background: `${p.color}1A`, color: p.color, marginBottom: "8px" }}>
                <Icon size={18} strokeWidth={2} />
              </div>
              <p style={styles.streakNumber}>{streak}</p>
              <p style={styles.streakLabel}>{streak === 1 ? "dia" : "dias"} · {p.label}</p>
            </div>
          );
        })}
      </div>

      <h3 style={styles.sectionTitle}>Insights da semana</h3>
      <div style={styles.insightsList}>
        {sleepDelta !== null && (
          <div style={styles.insightCard}>
            <Sparkles size={16} color="#5C6B8C" style={{ flexShrink: 0, marginTop: "2px" }} />
            <p style={styles.insightText}>
              Sua média de sono {sleepDelta >= 0 ? "subiu" : "caiu"} {Math.abs(sleepDelta).toFixed(1)}h em relação à
              semana passada ({weeklyStats.avgSleepThisWeek.toFixed(1)}h vs {weeklyStats.avgSleepLastWeek.toFixed(1)}h).
            </p>
          </div>
        )}
        {topStreakPillar && topStreak[1] > 0 && (
          <div style={styles.insightCard}>
            <Sparkles size={16} color="#A35D3A" style={{ flexShrink: 0, marginTop: "2px" }} />
            <p style={styles.insightText}>
              Seu melhor momento agora é <strong>{topStreakPillar.label}</strong>, com {topStreak[1]}{" "}
              {topStreak[1] === 1 ? "dia" : "dias"} consecutivos.
            </p>
          </div>
        )}
        {avgGoalProgress !== null && (
          <div style={styles.insightCard}>
            <Sparkles size={16} color="#7A8C5A" style={{ flexShrink: 0, marginTop: "2px" }} />
            <p style={styles.insightText}>
              Seu progresso médio nas metas do Centenarian Decathlon está em <strong>{avgGoalProgress}%</strong>.
            </p>
          </div>
        )}
        {sleepDelta === null && !topStreakPillar && (
          <p style={styles.emptyHint}>Continue registrando seus dias para ver insights aqui.</p>
        )}
      </div>
    </div>
  );
}

function PillarCard({ pillar, entry, streak, onSetAnswer }) {
  const Icon = pillar.icon;
  const selectedType = entry.type;
  const selectedQuality = entry.quality;
  const [showNote, setShowNote] = useState(!!entry.note);

  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <div style={{ ...styles.iconWrap, background: `${pillar.color}1A`, color: pillar.color }}>
          <Icon size={20} strokeWidth={2} />
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={styles.cardTitle}>
            {pillar.label}
            {streak > 1 && <span style={{ ...styles.streakBadge, color: pillar.color }}>· {streak} dias</span>}
          </h3>
          <p style={styles.cardQuestion}>{pillar.question}</p>
        </div>
        {selectedType !== undefined && (
          <div style={{ ...styles.doneBadge, background: pillar.color }}>
            <Check size={14} color="#fff" strokeWidth={3} />
          </div>
        )}
      </div>

      <div style={styles.optionsRow}>
        {pillar.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => onSetAnswer(pillar.id, "type", idx)}
            style={{
              ...styles.optionBtn,
              ...(selectedType === idx ? { background: pillar.color, color: "#fff", borderColor: pillar.color } : {}),
            }}
          >
            {opt}
          </button>
        ))}
      </div>

      {selectedType !== undefined && (
        <div style={styles.qualitySection}>
          <p style={styles.qualityQuestion}>{pillar.qualityQuestion}</p>
          <div style={styles.qualityRow}>
            {QUALITY_LABELS.map((label, idx) => {
              const value = idx + 1;
              const isSelected = selectedQuality === value;
              return (
                <button
                  key={value}
                  onClick={() => onSetAnswer(pillar.id, "quality", value)}
                  title={label}
                  style={{
                    ...styles.qualityDot,
                    ...(isSelected ? { background: pillar.color, color: "#fff", borderColor: pillar.color } : {}),
                  }}
                >
                  {value}
                </button>
              );
            })}
          </div>
          {selectedQuality && <p style={{ ...styles.qualityLabel, color: pillar.color }}>{QUALITY_LABELS[selectedQuality - 1]}</p>}

          {!showNote && (
            <button onClick={() => setShowNote(true)} style={styles.addNoteBtn}>
              <Pencil size={12} /> Adicionar nota
            </button>
          )}
          {showNote && (
            <textarea
              value={entry.note || ""}
              onChange={(e) => onSetAnswer(pillar.id, "note", e.target.value)}
              placeholder="Ex: fiz zona 2 na esteira, 45min, me senti bem disposto..."
              style={styles.noteInput}
              rows={2}
            />
          )}
        </div>
      )}
    </div>
  );
}

function HistoricoView({ records, historyDays }) {
  const [chartPillar, setChartPillar] = useState("sono");

  const sleepHoursIndex = { 0: 4, 1: 5.5, 2: 7.5, 3: 9 };

  const chartData = useMemo(() => {
    const last30 = Array.from({ length: 30 }, (_, i) => dateKeyDaysAgo(29 - i));
    return last30.map((key) => {
      const entry = records[key]?.[chartPillar];
      const d = new Date(key + "T00:00:00");
      const label = d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
      let value = null;
      if (chartPillar === "sono" && entry?.type !== undefined) {
        value = sleepHoursIndex[entry.type];
      } else {
        value = entry?.quality ?? null;
      }
      return { date: label, value };
    });
  }, [records, chartPillar]);

  const adherenceData = useMemo(() => {
    const last7 = Array.from({ length: 7 }, (_, i) => dateKeyDaysAgo(6 - i));
    return PILLARS.map((p) => {
      const count = last7.filter((key) => records[key]?.[p.id]?.type !== undefined).length;
      return { name: p.label.split(" ")[0], value: count, color: p.color };
    });
  }, [records]);

  const isSleep = chartPillar === "sono";

  return (
    <div>
      <h3 style={styles.sectionTitle}>Tendência (últimos 30 dias)</h3>
      <div style={styles.chartPillSelector}>
        {PILLARS.map((p) => (
          <button
            key={p.id}
            onClick={() => setChartPillar(p.id)}
            style={{
              ...styles.chartPill,
              ...(chartPillar === p.id ? { background: p.color, color: "#fff", borderColor: p.color } : {}),
            }}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div style={styles.chartCard}>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ECE5D8" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#A39A8B" }} interval={4} axisLine={false} tickLine={false} />
            <YAxis
              domain={isSleep ? [0, 10] : [0, 5]}
              tick={{ fontSize: 10, fill: "#A39A8B" }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip
              contentStyle={{ fontFamily: "'Helvetica Neue', Arial, sans-serif", fontSize: "12px", borderRadius: "8px", border: "1px solid #ECE5D8" }}
              formatter={(v) => [isSleep ? `${v}h` : `${v}/5`, isSleep ? "Sono" : "Qualidade"]}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={PILLARS.find((p) => p.id === chartPillar)?.color || "#7A8C5A"}
              strokeWidth={2}
              dot={false}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <h3 style={styles.sectionTitle}>Aderência nos últimos 7 dias</h3>
      <div style={styles.chartCard}>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={adherenceData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ECE5D8" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#A39A8B" }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 7]} tick={{ fontSize: 10, fill: "#A39A8B" }} axisLine={false} tickLine={false} width={20} />
            <Tooltip
              contentStyle={{ fontFamily: "'Helvetica Neue', Arial, sans-serif", fontSize: "12px", borderRadius: "8px", border: "1px solid #ECE5D8" }}
              formatter={(v) => [`${v}/7 dias`, "Registrado"]}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {adherenceData.map((entry, idx) => (
                <Bar key={idx} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <h3 style={styles.sectionTitle}>Últimos 14 dias</h3>
      <div style={styles.historyList}>
        {historyDays.map((day) => {
          const data = records[day] || {};
          const count = PILLARS.filter((p) => data[p.id]?.type !== undefined).length;
          const d = new Date(day + "T00:00:00");
          const dayNum = d.getDate();
          const weekday = d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");

          return (
            <div key={day} style={styles.historyRow}>
              <div style={styles.historyDate}>
                <span style={styles.historyWeekday}>{weekday}</span>
                <span style={styles.historyDayNum}>{dayNum}</span>
              </div>
              <div style={styles.historyBars}>
                {PILLARS.map((p) => {
                  const done = data[p.id]?.type !== undefined;
                  return <div key={p.id} title={p.label} style={{ ...styles.historyDot, background: done ? p.color : "#E4DDD2" }} />;
                })}
              </div>
              <span style={styles.historyCount}>{count}/5</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MetasView({ goals, setGoals }) {
  const [newGoal, setNewGoal] = useState("");

  const updateProgress = (id, delta) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, progress: Math.max(0, Math.min(100, g.progress + delta)) } : g))
    );
  };

  const addGoal = () => {
    const text = newGoal.trim();
    if (!text) return;
    setGoals((prev) => [...prev, { id: `meta-${Date.now()}`, label: text, target: 90, progress: 0 }]);
    setNewGoal("");
  };

  // Edição: guarda qual meta está sendo editada e o texto provisório
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  // Exclusão: guarda qual meta está pedindo confirmação
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const startEdit = (goal) => {
    setConfirmDeleteId(null);
    setEditingId(goal.id);
    setEditText(goal.label);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const saveEdit = () => {
    const text = editText.trim();
    if (!text) return;
    setGoals((prev) => prev.map((g) => (g.id === editingId ? { ...g, label: text } : g)));
    cancelEdit();
  };

  const askDelete = (id) => {
    cancelEdit();
    setConfirmDeleteId(id);
  };

  const confirmDelete = () => {
    setGoals((prev) => prev.filter((g) => g.id !== confirmDeleteId));
    setConfirmDeleteId(null);
  };

  return (
    <div>
      <div style={styles.heroCard}>
        <p style={styles.heroGreeting}>Pense no futuro.</p>
        <p style={styles.heroText}>
          O "Centenarian Decathlon" é um conceito do livro Outlive: liste as atividades físicas que você quer
          conseguir fazer com 80, 90 ou 100 anos — e treine hoje para ter "margem" suficiente para isso.
        </p>
      </div>

      <h3 style={styles.sectionTitle}>Suas metas de longo prazo</h3>
      <div style={styles.cardGrid}>
        {goals.length === 0 && (
          <p style={styles.emptyHint}>Você ainda não tem metas. Adicione uma abaixo.</p>
        )}
        {goals.map((goal) => (
          <div key={goal.id} style={styles.card}>
            {editingId === goal.id ? (
              <div style={{ marginBottom: "12px" }}>
                <input
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveEdit();
                    if (e.key === "Escape") cancelEdit();
                  }}
                  autoFocus
                  aria-label="Texto da meta"
                  style={{ ...styles.addGoalInput, width: "100%", boxSizing: "border-box" }}
                />
                <div style={styles.goalActionRow}>
                  <button onClick={cancelEdit} style={styles.goalSecondaryBtn}>Cancelar</button>
                  <button
                    onClick={saveEdit}
                    disabled={!editText.trim()}
                    style={{
                      ...styles.addGoalBtn,
                      ...(!editText.trim() ? { opacity: 0.4, cursor: "not-allowed" } : {}),
                    }}
                  >
                    Salvar
                  </button>
                </div>
              </div>
            ) : (
              <div style={styles.goalHeader}>
                <p style={{ ...styles.goalLabel, margin: 0 }}>{goal.label}</p>
                <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                  <button onClick={() => startEdit(goal)} style={styles.goalBtn} aria-label="Editar meta" title="Editar">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => askDelete(goal.id)} style={styles.goalBtn} aria-label="Excluir meta" title="Excluir">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )}
            {confirmDeleteId === goal.id && (
              <div style={styles.goalConfirmBox}>
                <p style={styles.goalConfirmText}>Excluir esta meta? Não dá para desfazer.</p>
                <div style={styles.goalActionRow}>
                  <button onClick={() => setConfirmDeleteId(null)} style={styles.goalSecondaryBtn}>Cancelar</button>
                  <button onClick={confirmDelete} style={styles.goalDangerBtn}>Sim, excluir</button>
                </div>
              </div>
            )}
            <div style={styles.goalBarTrack}>
              <div style={{ ...styles.goalBarFill, width: `${goal.progress}%` }} />
            </div>
            <div style={styles.goalControls}>
              <span style={styles.goalPercent}>{goal.progress}% da margem desejada</span>
              <div style={{ display: "flex", gap: "6px" }}>
                <button onClick={() => updateProgress(goal.id, -5)} style={styles.goalBtn}>−</button>
                <button onClick={() => updateProgress(goal.id, 5)} style={styles.goalBtn}>+</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h3 style={styles.sectionTitle}>Adicionar nova meta</h3>
      <div style={styles.addGoalRow}>
        <input
          value={newGoal}
          onChange={(e) => setNewGoal(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addGoal()}
          placeholder="Ex: Jogar bola com meus netos sem cansar"
          style={styles.addGoalInput}
        />
        <button onClick={addGoal} style={styles.addGoalBtn}>Adicionar</button>
      </div>
    </div>
  );
}

function ComparativoView({ pillarAverages, pillarGoals, setPillarGoals }) {
  const radarData = PILLARS.map((p) => ({
    pillar: p.label.split(" ")[0],
    fullLabel: p.label,
    atual: Number(pillarAverages[p.id].toFixed(2)),
    meta: pillarGoals[p.id],
    color: p.color,
  }));

  const updateGoal = (id, delta) => {
    setPillarGoals((prev) => ({
      ...prev,
      [id]: Math.max(1, Math.min(5, Math.round((prev[id] + delta) * 10) / 10)),
    }));
  };

  // Sort by biggest gap (meta - atual) descending, to surface priority
  const sortedByGap = [...radarData].sort((a, b) => (b.meta - b.atual) - (a.meta - a.atual));

  return (
    <div>
      <div style={styles.heroCard}>
        <p style={styles.heroGreeting}>Medicina 3.0, na prática.</p>
        <p style={styles.heroText}>
          Você pode ser excelente em um pilar e fraco em outro. Aqui você compara sua média real (últimos 7 dias)
          com a meta que você definiu para cada pilar — assim fica claro onde focar primeiro.
        </p>
      </div>

      <h3 style={styles.sectionTitle}>Seu perfil atual vs. metas</h3>
      <div style={styles.chartCard}>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#ECE5D8" />
            <PolarAngleAxis dataKey="pillar" tick={{ fontSize: 12, fill: "#6B6358" }} />
            <PolarRadiusAxis domain={[0, 5]} tick={{ fontSize: 10, fill: "#A39A8B" }} tickCount={6} />
            <Radar name="Meta" dataKey="meta" stroke="#A39A8B" fill="#A39A8B" fillOpacity={0.15} strokeDasharray="4 4" />
            <Radar name="Atual (7 dias)" dataKey="atual" stroke="#7A8C5A" fill="#7A8C5A" fillOpacity={0.35} />
            <Legend wrapperStyle={{ fontFamily: "'Helvetica Neue', Arial, sans-serif", fontSize: "12px" }} />
            <Tooltip
              contentStyle={{ fontFamily: "'Helvetica Neue', Arial, sans-serif", fontSize: "12px", borderRadius: "8px", border: "1px solid #ECE5D8" }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <h3 style={styles.sectionTitle}>Prioridades (maior distância da meta primeiro)</h3>
      <div style={styles.cardGrid}>
        {sortedByGap.map((item) => {
          const pillar = PILLARS.find((p) => p.label === item.fullLabel);
          const Icon = pillar.icon;
          const gap = item.meta - item.atual;
          return (
            <div key={pillar.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <div style={{ ...styles.iconWrap, background: `${pillar.color}1A`, color: pillar.color }}>
                  <Icon size={20} strokeWidth={2} />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={styles.cardTitle}>{pillar.label}</h3>
                  <p style={styles.cardQuestion}>
                    Atual: <strong>{item.atual.toFixed(1)}</strong> · Meta: <strong>{item.meta.toFixed(1)}</strong>
                    {gap > 0.05 && <span style={{ color: pillar.color }}> · gap {gap.toFixed(1)}</span>}
                    {gap <= 0.05 && <span style={{ color: "#7A8C5A" }}> · meta atingida</span>}
                  </p>
                </div>
              </div>

              <div style={styles.goalBarTrack}>
                <div style={{ ...styles.goalBarFill, width: `${(item.atual / 5) * 100}%`, background: pillar.color }} />
                <div style={{ ...styles.goalMarker, left: `${(item.meta / 5) * 100}%` }} />
              </div>

              <div style={styles.goalControls}>
                <span style={styles.goalPercent}>Ajustar meta deste pilar</span>
                <div style={{ display: "flex", gap: "6px" }}>
                  <button onClick={() => updateGoal(pillar.id, -0.5)} style={styles.goalBtn}>−</button>
                  <button onClick={() => updateGoal(pillar.id, 0.5)} style={styles.goalBtn}>+</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const globalStyles = `
  * { box-sizing: border-box; }
  button { font-family: inherit; }
  textarea, input { font-family: inherit; }
  button:focus-visible, textarea:focus-visible, input:focus-visible {
    outline: 2px solid #7A8C5A;
    outline-offset: 2px;
  }
`;

const styles = {
  page: {
    minHeight: "100vh",
    background: "#F7F3EC",
    fontFamily: "'Georgia', 'Iowan Old Style', serif",
    color: "#3A332C",
    padding: "24px 16px 0",
    maxWidth: "640px",
    margin: "0 auto",
    position: "relative",
  },
  loading: {
    textAlign: "center",
    paddingTop: "80px",
    color: "#9C9182",
    fontFamily: "Georgia, serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
  },
  eyebrow: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "11px",
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "#A39A8B",
    margin: "0 0 4px 0",
  },
  title: {
    fontSize: "26px",
    fontWeight: "400",
    margin: 0,
    color: "#3A332C",
    letterSpacing: "-0.01em",
  },
  ringWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  ringText: {
    position: "absolute",
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "13px",
    fontWeight: "600",
    color: "#3A332C",
  },
  heroCard: {
    background: "#3D4A33",
    borderRadius: "18px",
    padding: "20px",
    marginBottom: "24px",
    color: "#F7F3EC",
  },
  heroGreeting: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "12px",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#C4B8A5",
    margin: "0 0 8px 0",
  },
  heroText: {
    fontSize: "16px",
    lineHeight: 1.5,
    margin: "0 0 12px 0",
  },
  heroBtn: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "13px",
    fontWeight: "600",
    background: "#7A8C5A",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    padding: "10px 16px",
    cursor: "pointer",
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: "400",
    color: "#3A332C",
    margin: "0 0 12px 0",
  },
  streakGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "10px",
    marginBottom: "24px",
  },
  streakCard: {
    background: "#FFFFFF",
    border: "1px solid #ECE5D8",
    borderRadius: "14px",
    padding: "14px",
  },
  streakNumber: {
    fontSize: "24px",
    fontWeight: "600",
    margin: "0 0 2px 0",
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    color: "#3A332C",
  },
  streakLabel: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "11px",
    color: "#9C9182",
    margin: 0,
  },
  streakBadge: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "11px",
    fontWeight: "600",
    marginLeft: "6px",
  },
  insightsList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginBottom: "24px",
  },
  insightCard: {
    display: "flex",
    gap: "10px",
    background: "#FFFFFF",
    border: "1px solid #ECE5D8",
    borderRadius: "12px",
    padding: "12px 14px",
  },
  insightText: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "13px",
    lineHeight: 1.5,
    color: "#6B6358",
    margin: 0,
  },
  emptyHint: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "13px",
    color: "#A39A8B",
    fontStyle: "italic",
  },
  dateNav: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    marginBottom: "18px",
  },
  dateNavBtn: {
    border: "1px solid #E4DDD2",
    background: "#fff",
    borderRadius: "50%",
    width: "32px",
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    color: "#3A332C",
  },
  dateLabel: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "14px",
    color: "#6B6358",
    textTransform: "capitalize",
    minWidth: "180px",
    textAlign: "center",
  },
  cardGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    marginBottom: "8px",
  },
  card: {
    background: "#FFFFFF",
    borderRadius: "16px",
    padding: "16px",
    border: "1px solid #ECE5D8",
  },
  cardHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    marginBottom: "12px",
  },
  iconWrap: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  cardTitle: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "15px",
    fontWeight: "600",
    margin: "2px 0 2px 0",
    color: "#3A332C",
  },
  cardQuestion: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "13px",
    color: "#9C9182",
    margin: 0,
  },
  doneBadge: {
    width: "22px",
    height: "22px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  optionsRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
  },
  optionBtn: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "12px",
    fontWeight: "500",
    padding: "8px 12px",
    borderRadius: "999px",
    border: "1px solid #E4DDD2",
    background: "#F7F3EC",
    color: "#6B6358",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  qualitySection: {
    marginTop: "14px",
    paddingTop: "14px",
    borderTop: "1px solid #ECE5D8",
  },
  qualityQuestion: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "12px",
    color: "#9C9182",
    margin: "0 0 8px 0",
  },
  qualityRow: {
    display: "flex",
    gap: "6px",
  },
  qualityDot: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    border: "1px solid #E4DDD2",
    background: "#F7F3EC",
    color: "#6B6358",
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  qualityLabel: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "12px",
    fontWeight: "600",
    margin: "8px 0 0 0",
  },
  addNoteBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "12px",
    color: "#A39A8B",
    background: "none",
    border: "none",
    cursor: "pointer",
    marginTop: "10px",
    padding: 0,
  },
  noteInput: {
    width: "100%",
    marginTop: "10px",
    padding: "10px 12px",
    borderRadius: "10px",
    border: "1px solid #E4DDD2",
    background: "#F7F3EC",
    fontSize: "13px",
    color: "#3A332C",
    resize: "vertical",
  },
  chartPillSelector: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    marginBottom: "12px",
  },
  chartPill: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "12px",
    fontWeight: "500",
    padding: "7px 12px",
    borderRadius: "999px",
    border: "1px solid #E4DDD2",
    background: "#FFFFFF",
    color: "#6B6358",
    cursor: "pointer",
  },
  chartCard: {
    background: "#FFFFFF",
    border: "1px solid #ECE5D8",
    borderRadius: "16px",
    padding: "12px 8px",
    marginBottom: "24px",
  },
  historyList: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    marginBottom: "8px",
  },
  historyRow: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "10px 12px",
    background: "#FFFFFF",
    borderRadius: "10px",
    border: "1px solid #ECE5D8",
  },
  historyDate: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "36px",
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    flexShrink: 0,
  },
  historyWeekday: {
    fontSize: "10px",
    textTransform: "uppercase",
    color: "#A39A8B",
    letterSpacing: "0.05em",
  },
  historyDayNum: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#3A332C",
  },
  historyBars: {
    display: "flex",
    gap: "5px",
    flex: 1,
  },
  historyDot: {
    width: "100%",
    height: "10px",
    borderRadius: "5px",
  },
  historyCount: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "12px",
    fontWeight: "600",
    color: "#9C9182",
    width: "32px",
    textAlign: "right",
    flexShrink: 0,
  },
  goalLabel: {
    fontSize: "15px",
    margin: "0 0 12px 0",
    color: "#3A332C",
    lineHeight: 1.4,
  },
  goalBarTrack: {
    width: "100%",
    height: "8px",
    background: "#ECE5D8",
    borderRadius: "999px",
    marginBottom: "10px",
    position: "relative",
  },
  goalBarFill: {
    height: "100%",
    background: "#7A8C5A",
    borderRadius: "999px",
    transition: "width 0.3s ease",
  },
  goalMarker: {
    position: "absolute",
    top: "-3px",
    width: "2px",
    height: "14px",
    background: "#3A332C",
  },
  goalControls: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  goalPercent: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "12px",
    color: "#9C9182",
  },
  goalBtn: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    border: "1px solid #E4DDD2",
    background: "#F7F3EC",
    color: "#3A332C",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  goalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "10px",
    marginBottom: "12px",
  },
  goalActionRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "8px",
    marginTop: "8px",
  },
  goalSecondaryBtn: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "13px",
    fontWeight: "600",
    background: "#F7F3EC",
    color: "#3A332C",
    border: "1px solid #E4DDD2",
    borderRadius: "10px",
    padding: "10px 16px",
    cursor: "pointer",
  },
  goalDangerBtn: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "13px",
    fontWeight: "600",
    background: "#A35D3A",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    padding: "10px 16px",
    cursor: "pointer",
  },
  goalConfirmBox: {
    background: "#F7F3EC",
    border: "1px solid #E4DDD2",
    borderRadius: "10px",
    padding: "12px",
    marginBottom: "12px",
  },
  goalConfirmText: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "13px",
    color: "#3A332C",
    margin: 0,
  },
  addGoalRow: {
    display: "flex",
    gap: "8px",
    marginBottom: "12px",
  },
  addGoalInput: {
    flex: 1,
    padding: "10px 14px",
    borderRadius: "10px",
    border: "1px solid #E4DDD2",
    background: "#FFFFFF",
    fontSize: "13px",
    color: "#3A332C",
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
  },
  addGoalBtn: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "13px",
    fontWeight: "600",
    background: "#3D4A33",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    padding: "10px 16px",
    cursor: "pointer",
  },
  bottomNav: {
    position: "fixed",
    bottom: 0,
    left: 0,
    right: 0,
    maxWidth: "640px",
    margin: "0 auto",
    background: "#FFFFFF",
    borderTop: "1px solid #ECE5D8",
    display: "flex",
    justifyContent: "space-around",
    padding: "10px 0 16px",
  },
  navBtn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4px",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#A39A8B",
    padding: "4px 12px",
  },
  navBtnActive: {
    color: "#7A8C5A",
  },
  navLabel: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    fontSize: "11px",
    fontWeight: "500",
  },
};
