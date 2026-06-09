import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  HelpCircle,
  Zap,
  Award,
  BookOpen,
  ArrowRight,
  Info,
  Volume2,
  VolumeX,
  Clock,
  Layers,
  Target,
  Sparkles,
  Trash,
  Copy,
  Download,
} from "lucide-react";
import { DeviceIcon } from "@/components/NetworkIcons";
import { Button } from "@/components/ui/button";

// --- TIPOS DE DATOS ---
interface Device {
  id: string;
  type: string;
  name: string;
  x?: number;
  y?: number;
}

interface Row {
  id: string;
  type: "component" | "connection";
  cells?: (Device | null)[];
}

interface Connection {
  id: string;
  fromDeviceId: string;
  toDeviceId: string;
  status: "pending" | "correct" | "incorrect";
}

interface Level {
  id: number;
  name: string;
  difficulty: "Fácil" | "Medio" | "Difícil";
  timeLimit: number;
  targetScore: number;
  description: string;
}

// --- DISPOSITIVOS EXPANDIDOS (12+ elementos) ---
const DEVICE_TYPES = [
  { type: "Internet", label: "Internet", color: "from-blue-500/20 to-blue-700/30 text-blue-400", icon: "globe" },
  { type: "Router", label: "Router", color: "from-purple-500/20 to-purple-700/30 text-purple-400", icon: "router" },
  { type: "Switch", label: "Switch", color: "from-cyan-500/20 to-cyan-700/30 text-cyan-400", icon: "switch" },
  { type: "Computador", label: "Computador", color: "from-yellow-500/20 to-yellow-700/30 text-yellow-400", icon: "computer" },
  { type: "Access Point", label: "Access Point", color: "from-rose-500/20 to-rose-700/30 text-rose-400", icon: "wifi" },
  { type: "Servidor", label: "Servidor", color: "from-emerald-500/20 to-emerald-700/30 text-emerald-400", icon: "server" },
  { type: "Impresora", label: "Impresora", color: "from-orange-500/20 to-orange-700/30 text-orange-400", icon: "printer" },
  { type: "Firewall", label: "Firewall", color: "from-red-500/20 to-red-700/30 text-red-400", icon: "shield" },
  { type: "Hub", label: "Hub", color: "from-indigo-500/20 to-indigo-700/30 text-indigo-400", icon: "hub" },
  { type: "Módem", label: "Módem", color: "from-pink-500/20 to-pink-700/30 text-pink-400", icon: "modem" },
  { type: "NAS", label: "NAS", color: "from-teal-500/20 to-teal-700/30 text-teal-400", icon: "storage" },
  { type: "Cámara IP", label: "Cámara IP", color: "from-violet-500/20 to-violet-700/30 text-violet-400", icon: "camera" },
  { type: "Teléfono IP", label: "Teléfono IP", color: "from-amber-500/20 to-amber-700/30 text-amber-400", icon: "phone" },
];

// --- REGLAS DE CONEXIÓN MEJORADAS ---
const CONNECTION_RULES: Record<string, { correct: string[]; incorrect: string[]; description: string }> = {
  "Internet": {
    correct: ["Módem"],
    incorrect: ["Switch", "Computador", "Access Point", "Servidor", "Impresora", "Router", "Firewall", "Hub", "NAS", "Cámara IP", "Teléfono IP"],
    description: "Internet solo se conecta a Módem"
  },
  "Módem": {
    correct: ["Internet", "Router", "Firewall"],
    incorrect: ["Switch", "Computador", "Access Point", "Servidor", "Impresora", "Hub", "NAS"],
    description: "Módem conecta Internet con Router o Firewall"
  },
  "Firewall": {
    correct: ["Módem", "Router", "Switch"],
    incorrect: ["Internet", "Computador", "Access Point", "Servidor", "Impresora", "Hub"],
    description: "Firewall protege la red entre Módem y Router"
  },
  "Router": {
    correct: ["Módem", "Firewall", "Switch", "Computador", "Access Point", "Servidor", "Impresora", "Hub", "NAS", "Teléfono IP"],
    incorrect: ["Internet"],
    description: "Router distribuye conexión a toda la red"
  },
  "Switch": {
    correct: ["Router", "Computador", "Servidor", "Impresora", "Access Point", "Hub", "NAS", "Cámara IP", "Teléfono IP"],
    incorrect: ["Internet", "Módem", "Firewall"],
    description: "Switch conecta dispositivos en la LAN"
  },
  "Computador": {
    correct: ["Switch", "Router", "Access Point", "Hub"],
    incorrect: ["Internet", "Módem", "Firewall", "Servidor", "Impresora", "NAS", "Cámara IP", "Teléfono IP"],
    description: "Computador se conecta a Switch o Access Point"
  },
  "Access Point": {
    correct: ["Switch", "Router", "Hub"],
    incorrect: ["Internet", "Módem", "Firewall", "Impresora", "Servidor", "NAS", "Cámara IP", "Teléfono IP"],
    description: "Access Point proporciona WiFi a la red"
  },
  "Servidor": {
    correct: ["Switch", "Router", "Hub"],
    incorrect: ["Internet", "Módem", "Firewall", "Impresora", "Access Point", "NAS", "Cámara IP", "Teléfono IP"],
    description: "Servidor se conecta a Switch o Router"
  },
  "Impresora": {
    correct: ["Switch", "Router", "Access Point", "Hub"],
    incorrect: ["Internet", "Módem", "Firewall", "Servidor", "NAS", "Cámara IP", "Teléfono IP"],
    description: "Impresora se conecta a Switch o WiFi"
  },
  "Hub": {
    correct: ["Router", "Switch", "Computador", "Servidor", "Impresora", "Access Point"],
    incorrect: ["Internet", "Módem", "Firewall", "NAS", "Cámara IP", "Teléfono IP"],
    description: "Hub conecta múltiples dispositivos"
  },
  "NAS": {
    correct: ["Switch", "Router", "Hub"],
    incorrect: ["Internet", "Módem", "Firewall", "Computador", "Access Point", "Servidor", "Impresora", "Cámara IP", "Teléfono IP"],
    description: "NAS (almacenamiento) se conecta a Switch"
  },
  "Cámara IP": {
    correct: ["Switch", "Router", "Access Point", "Hub"],
    incorrect: ["Internet", "Módem", "Firewall", "Computador", "Servidor", "Impresora", "NAS", "Teléfono IP"],
    description: "Cámara IP se conecta a Switch o WiFi"
  },
  "Teléfono IP": {
    correct: ["Switch", "Router", "Access Point", "Hub"],
    incorrect: ["Internet", "Módem", "Firewall", "Computador", "Servidor", "Impresora", "NAS", "Cámara IP"],
    description: "Teléfono IP se conecta a Switch o WiFi"
  },
};

// --- NIVELES DEL JUEGO ---
const LEVELS: Level[] = [
  {
    id: 1,
    name: "Principiante",
    difficulty: "Fácil",
    timeLimit: 300,
    targetScore: 50,
    description: "Conecta 5 dispositivos básicos correctamente"
  },
  {
    id: 2,
    name: "Intermedio",
    difficulty: "Medio",
    timeLimit: 240,
    targetScore: 100,
    description: "Construye una red pequeña con 8 dispositivos"
  },
  {
    id: 3,
    name: "Avanzado",
    difficulty: "Difícil",
    timeLimit: 180,
    targetScore: 200,
    description: "Diseña una red completa con 12+ dispositivos"
  },
];

// --- FUNCIONES DE SONIDO ---
const playSound = (type: "success" | "error" | "click" | "levelup" | "gameend") => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  switch (type) {
    case "success":
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
      break;
    case "error":
      oscillator.frequency.value = 300;
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
      break;
    case "click":
      oscillator.frequency.value = 600;
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
      break;
    case "levelup":
      oscillator.frequency.value = 1000;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.4);
      break;
    case "gameend":
      oscillator.frequency.value = 1200;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
      break;
  }
};

export default function Home() {
  // --- ESTADOS PRINCIPALES ---
  const [rows, setRows] = useState<Row[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [score, setScore] = useState<number>(0);
  const [draggedType, setDraggedType] = useState<string | null>(null);
  const [connectionSource, setConnectionSource] = useState<{ rowId: string; cellIndex: number; device: Device } | null>(null);
  const [connectionMode, setConnectionMode] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ text: "Bien" | "Error"; type: "success" | "error"; message: string } | null>(null);
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [currentLevel, setCurrentLevel] = useState<Level>(LEVELS[0]);
  const [timeRemaining, setTimeRemaining] = useState<number>(LEVELS[0].timeLimit);
  const [gameActive, setGameActive] = useState<boolean>(false);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [showLevelSelector, setShowLevelSelector] = useState<boolean>(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // --- INICIALIZAR MODELO POR DEFECTO ---
  const initDefaultModel = () => {
    const newRows: Row[] = [
      { id: "comp-0", type: "component", cells: [{ id: "internet-0", type: "Internet", name: "Internet" }, null, null] },
      { id: "conn-0", type: "connection" },
    ];
    setRows(newRows);
    setConnections([]);
    setScore(0);
    setTimeRemaining(currentLevel.timeLimit);
    setGameActive(true);
    if (soundEnabled) playSound("click");
  };

  // --- TEMPORIZADOR ---
  useEffect(() => {
    if (!gameActive) return;

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setGameActive(false);
          if (soundEnabled) playSound("gameend");
          toast.error("¡Tiempo agotado!");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameActive, soundEnabled]);

  // --- AGREGAR DISPOSITIVO ---
  const addDevice = (type: string) => {
    if (!gameActive) {
      toast.error("Inicia un nivel primero");
      return;
    }

    const newDevice: Device = {
      id: `${type}-${Date.now()}`,
      type,
      name: `${type} ${Math.floor(Math.random() * 100)}`,
    };

    const newRows = [...rows];
    let added = false;

    for (let i = 0; i < newRows.length; i++) {
      if (newRows[i].type === "component") {
        if (!newRows[i].cells) newRows[i].cells = [null, null, null];
        for (let j = 0; j < newRows[i].cells!.length; j++) {
          if (!newRows[i].cells![j]) {
            newRows[i].cells![j] = newDevice;
            added = true;
            break;
          }
        }
        if (added) break;
      }
    }

    if (!added) {
      newRows.push({ id: `comp-${Date.now()}`, type: "component", cells: [newDevice, null, null] });
    }

    setRows(newRows);
    if (soundEnabled) playSound("click");
  };

  // --- ELIMINAR DISPOSITIVO ---
  const removeDevice = (deviceId: string) => {
    const newRows = rows.map((row) => ({
      ...row,
      cells: row.cells?.map((cell) => (cell?.id === deviceId ? null : cell)),
    }));

    const newConnections = connections.filter(
      (conn) => conn.fromDeviceId !== deviceId && conn.toDeviceId !== deviceId
    );

    setRows(newRows);
    setConnections(newConnections);
    setSelectedDevice(null);
    if (soundEnabled) playSound("click");
  };

  // --- CONECTAR DISPOSITIVOS ---
  const handleDeviceClick = (rowId: string, cellIndex: number, device: Device) => {
    if (!gameActive) return;

    if (!connectionMode) {
      setConnectionSource({ rowId, cellIndex, device });
      setConnectionMode(true);
      if (soundEnabled) playSound("click");
      return;
    }

    if (connectionSource && connectionSource.device.id === device.id) {
      setConnectionMode(false);
      setConnectionSource(null);
      return;
    }

    const fromType = connectionSource!.device.type;
    const toType = device.type;
    const rules = CONNECTION_RULES[fromType];

    const isCorrect = rules.correct.includes(toType);
    const connectionId = `conn-${Date.now()}`;

    const newConnection: Connection = {
      id: connectionId,
      fromDeviceId: connectionSource!.device.id,
      toDeviceId: device.id,
      status: isCorrect ? "correct" : "incorrect",
    };

    setConnections([...connections, newConnection]);

    if (isCorrect) {
      setScore(score + 10);
      setFeedback({
        text: "Bien",
        type: "success",
        message: `✓ Conexión correcta: ${fromType} → ${toType}`,
      });
      if (soundEnabled) playSound("success");
    } else {
      setFeedback({
        text: "Error",
        type: "error",
        message: `✗ ${fromType} no puede conectarse a ${toType}. ${rules.description}`,
      });
      if (soundEnabled) playSound("error");
    }

    setTimeout(() => setFeedback(null), 2000);
    setConnectionMode(false);
    setConnectionSource(null);
  };

  // --- ELIMINAR CONEXIÓN ---
  const removeConnection = (connectionId: string) => {
    setConnections(connections.filter((conn) => conn.id !== connectionId));
    if (soundEnabled) playSound("click");
  };

  // --- SELECCIONAR NIVEL ---
  const selectLevel = (level: Level) => {
    setCurrentLevel(level);
    setShowLevelSelector(false);
    initDefaultModel();
  };

  // --- REINICIAR JUEGO ---
  const resetGame = () => {
    setShowLevelSelector(true);
    setRows([]);
    setConnections([]);
    setScore(0);
    setGameActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (soundEnabled) playSound("click");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const correctConnections = connections.filter((c) => c.status === "correct").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
      {/* SELECTOR DE NIVELES */}
      <AnimatePresence>
        {showLevelSelector && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-8 max-w-2xl w-full mx-4 border border-cyan-500/20"
            >
              <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Selecciona un Nivel
              </h2>
              <p className="text-slate-400 mb-8">Elige el nivel de dificultad para comenzar</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {LEVELS.map((level) => (
                  <motion.button
                    key={level.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => selectLevel(level)}
                    className={`p-6 rounded-xl border-2 transition-all ${
                      level.difficulty === "Fácil"
                        ? "border-green-500/50 bg-green-500/10 hover:bg-green-500/20"
                        : level.difficulty === "Medio"
                        ? "border-yellow-500/50 bg-yellow-500/10 hover:bg-yellow-500/20"
                        : "border-red-500/50 bg-red-500/10 hover:bg-red-500/20"
                    }`}
                  >
                    <Layers className="w-8 h-8 mx-auto mb-3" />
                    <h3 className="font-bold text-lg mb-2">{level.name}</h3>
                    <p className="text-sm text-slate-400 mb-3">{level.description}</p>
                    <div className="text-xs space-y-1">
                      <p>⏱️ {Math.floor(level.timeLimit / 60)}m</p>
                      <p>🎯 {level.targetScore} pts</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <div className="bg-slate-900/50 backdrop-blur-md border-b border-cyan-500/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap className="w-8 h-8 text-cyan-400" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              NetLab Pro
            </h1>
          </div>

          <div className="flex items-center gap-6">
            {/* PUNTUACIÓN */}
            <motion.div className="flex items-center gap-2 bg-cyan-500/10 px-4 py-2 rounded-lg border border-cyan-500/20">
              <Award className="w-5 h-5 text-cyan-400" />
              <span className="font-bold">{score}</span>
            </motion.div>

            {/* TEMPORIZADOR */}
            {gameActive && (
              <motion.div
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
                  timeRemaining < 30
                    ? "bg-red-500/10 border-red-500/20"
                    : "bg-blue-500/10 border-blue-500/20"
                }`}
              >
                <Clock className="w-5 h-5" />
                <span className="font-bold font-mono">{formatTime(timeRemaining)}</span>
              </motion.div>
            )}

            {/* NIVEL */}
            <div className="text-sm font-semibold bg-purple-500/10 px-3 py-2 rounded-lg border border-purple-500/20">
              {currentLevel.name}
            </div>

            {/* CONTROLES */}
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="text-cyan-400 hover:bg-cyan-500/20"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={resetGame}
                className="text-cyan-400 hover:bg-cyan-500/20"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* PANEL IZQUIERDO - DISPOSITIVOS */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="lg:col-span-1 space-y-4"
        >
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-cyan-500/20">
            <h3 className="font-bold text-cyan-400 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Dispositivos ({DEVICE_TYPES.length})
            </h3>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {DEVICE_TYPES.map((device) => (
                <motion.button
                  key={device.type}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => addDevice(device.type)}
                  disabled={!gameActive}
                  className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                    gameActive
                      ? `${device.color} border-opacity-50 hover:border-opacity-100 cursor-pointer`
                      : "opacity-50 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <DeviceIcon type={device.type} className="w-4 h-4" />
                    <span className="text-sm font-semibold">{device.label}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* INFORMACIÓN DEL DISPOSITIVO SELECCIONADO */}
          {selectedDevice && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-cyan-500/20"
            >
              <h4 className="font-bold text-cyan-400 mb-3 flex items-center gap-2">
                <Info className="w-4 h-4" />
                Información
              </h4>
              <div className="text-sm space-y-2">
                <p>
                  <span className="text-slate-400">Tipo:</span> {selectedDevice.type}
                </p>
                <p>
                  <span className="text-slate-400">Nombre:</span> {selectedDevice.name}
                </p>
                <p className="text-slate-400 text-xs">
                  {CONNECTION_RULES[selectedDevice.type]?.description}
                </p>
              </div>
            </motion.div>
          )}

          {/* GUÍA */}
          {showGuide && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-blue-500/10 backdrop-blur-sm rounded-xl p-4 border border-blue-500/20"
            >
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-bold text-blue-400 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Cómo Jugar
                </h4>
                <button onClick={() => setShowGuide(false)} className="text-slate-400 hover:text-white">
                  ✕
                </button>
              </div>
              <ul className="text-xs space-y-2 text-slate-300">
                <li>✓ Haz clic en dispositivos para agregarlos</li>
                <li>✓ Haz clic en uno y luego en otro para conectar</li>
                <li>✓ Las conexiones verdes son correctas</li>
                <li>✓ Las rojas son incorrectas</li>
                <li>✓ Consigue el puntaje objetivo antes del tiempo</li>
              </ul>
            </motion.div>
          )}
        </motion.div>

        {/* PANEL CENTRAL - ÁREA DE TRABAJO */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="lg:col-span-2 bg-slate-800/30 backdrop-blur-sm rounded-xl p-6 border border-cyan-500/20 min-h-96"
        >
          <h3 className="font-bold text-cyan-400 mb-4">Área de Trabajo</h3>

          <div className="space-y-3">
            {rows.map((row) => (
              <motion.div
                key={row.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex gap-2"
              >
                {row.type === "component" && row.cells ? (
                  <>
                    {row.cells.map((device, idx) => (
                      <motion.div
                        key={idx}
                        whileHover={{ scale: 1.05 }}
                        className="flex-1"
                      >
                        {device ? (
                          <motion.button
                            onClick={() => {
                              setSelectedDevice(device);
                              handleDeviceClick(row.id, idx, device);
                            }}
                            className={`w-full p-4 rounded-lg border-2 transition-all ${
                              connectionSource?.device.id === device.id
                                ? "border-cyan-400 bg-cyan-500/20 ring-2 ring-cyan-400"
                                : `${DEVICE_TYPES.find((d) => d.type === device.type)?.color} border-opacity-50`
                            }`}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <DeviceIcon type={device.type} className="w-5 h-5" />
                                <div className="text-left">
                                  <p className="text-xs font-semibold">{device.type}</p>
                                  <p className="text-xs opacity-75">{device.name}</p>
                                </div>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeDevice(device.id);
                                }}
                                className="opacity-0 hover:opacity-100 transition-opacity"
                              >
                                <Trash2 className="w-4 h-4 text-red-400" />
                              </button>
                            </div>
                          </motion.button>
                        ) : (
                          <div className="w-full p-4 rounded-lg border-2 border-dashed border-slate-600 flex items-center justify-center text-slate-500 text-sm">
                            Vacío
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </>
                ) : (
                  <div className="w-full h-1 bg-gradient-to-r from-transparent via-slate-600 to-transparent" />
                )}
              </motion.div>
            ))}
          </div>

          {/* CONEXIONES */}
          {connections.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 pt-6 border-t border-slate-700"
            >
              <h4 className="font-bold text-cyan-400 mb-3">Conexiones ({connections.length})</h4>
              <div className="space-y-2">
                {connections.map((conn) => {
                  const fromDevice = rows
                    .flatMap((r) => r.cells || [])
                    .find((d) => d?.id === conn.fromDeviceId);
                  const toDevice = rows
                    .flatMap((r) => r.cells || [])
                    .find((d) => d?.id === conn.toDeviceId);

                  return (
                    <motion.div
                      key={conn.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`p-3 rounded-lg border flex items-center justify-between ${
                        conn.status === "correct"
                          ? "bg-green-500/10 border-green-500/30"
                          : "bg-red-500/10 border-red-500/30"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-sm">
                        {conn.status === "correct" ? (
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-400" />
                        )}
                        <span>
                          {fromDevice?.type} → {toDevice?.type}
                        </span>
                      </div>
                      <button
                        onClick={() => removeConnection(conn.id)}
                        className="opacity-0 hover:opacity-100 transition-opacity"
                      >
                        <Trash className="w-4 h-4 text-red-400" />
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* PANEL DERECHO - ESTADÍSTICAS */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="lg:col-span-1 space-y-4"
        >
          {/* ESTADÍSTICAS */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-cyan-500/20">
            <h3 className="font-bold text-cyan-400 mb-4 flex items-center gap-2">
              <Target className="w-4 h-4" />
              Estadísticas
            </h3>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-400 mb-1">Conexiones Correctas</p>
                <div className="bg-slate-700/50 rounded-lg p-2 flex items-center justify-between">
                  <span className="font-bold text-green-400">{correctConnections}</span>
                  <span className="text-xs text-slate-400">/ {connections.length}</span>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400 mb-1">Dispositivos Usados</p>
                <div className="bg-slate-700/50 rounded-lg p-2">
                  <span className="font-bold text-blue-400">
                    {rows.flatMap((r) => r.cells || []).filter((d) => d).length}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400 mb-1">Objetivo</p>
                <div className="bg-slate-700/50 rounded-lg p-2">
                  <span className="font-bold text-purple-400">{currentLevel.targetScore} pts</span>
                </div>
              </div>

              {score >= currentLevel.targetScore && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-green-500/20 border border-green-500/50 rounded-lg p-3 text-center"
                >
                  <p className="font-bold text-green-400 flex items-center justify-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    ¡Objetivo Alcanzado!
                  </p>
                </motion.div>
              )}
            </div>
          </div>

          {/* FEEDBACK */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`p-4 rounded-lg border ${
                  feedback.type === "success"
                    ? "bg-green-500/20 border-green-500/50"
                    : "bg-red-500/20 border-red-500/50"
                }`}
              >
                <p className={`font-bold text-sm ${feedback.type === "success" ? "text-green-400" : "text-red-400"}`}>
                  {feedback.message}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* BOTONES DE ACCIÓN */}
          <div className="space-y-2">
            <Button
              onClick={initDefaultModel}
              disabled={!showLevelSelector && !gameActive}
              className="w-full bg-cyan-600 hover:bg-cyan-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nueva Partida
            </Button>

            <Button
              onClick={() => {
                setRows([]);
                setConnections([]);
                setScore(0);
              }}
              variant="outline"
              className="w-full"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Limpiar Todo
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
