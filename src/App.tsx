import React, { useMemo, useState } from "react";
type Modulo = { cod: string; nombre: string; sct: number; nivel: number; bloque: string };
type Plan = { id: string; nombre: string; malla: Modulo[] };
type Regla = { tipo: "1:1" | "N:1" | "1:N"; origen: string[]; destino: string[] };
const PLAN_ORIGEN: Plan = { id: "icoc-2016", nombre: "ICOC 2016 (demo mínima)", malla: [
  { cod: "CAL-101", nombre: "Cálculo I", sct: 6, nivel: 1, bloque: "Básica" },
  { cod: "ALG-100", nombre: "Álgebra", sct: 6, nivel: 1, bloque: "Básica" },
  { cod: "FIS-GRAL", nombre: "Física General", sct: 6, nivel: 2, bloque: "Básica" }
]};
const PLAN_DESTINO: Plan = { id: "icoc-2026", nombre: "ICOC 2026 (demo mínima)", malla: [
  { cod: "CVI-200", nombre: "Cálculo en una Variable", sct: 6, nivel: 1, bloque: "FB" },
  { cod: "ALG-200", nombre: "Álgebra", sct: 6, nivel: 1, bloque: "FB" },
  { cod: "FIS-GRAL-2026", nombre: "Física General", sct: 6, nivel: 2, bloque: "FB" }
]};
const REGLAS: Regla[] = [
  { tipo: "1:1", origen: ["ALG-100"], destino: ["ALG-200"] },
  { tipo: "1:1", origen: ["FIS-GRAL"], destino: ["FIS-GRAL-2026"] },
  { tipo: "1:N", origen: ["CAL-101"], destino: ["CVI-200"] }
];
export default function App() {
  const [aprobados, setAprobados] = useState<string[]>([]);
  const destinoReconocido = useMemo(() => {
    const hechos = new Set(aprobados); const rec = new Set<string>();
    REGLAS.forEach(r => { if (r.origen.every(o => hechos.has(o))) r.destino.forEach(d => rec.add(d)); });
    return rec;
  }, [aprobados]);
  const origenPorNivel = useMemo(() => {
    const map = new Map<number, Modulo[]>(); PLAN_ORIGEN.malla.forEach(m => { const arr = map.get(m.nivel) || []; arr.push(m); map.set(m.nivel, arr); });
    return Array.from(map.entries()).sort((a,b)=>a[0]-b[0]);
  }, []);
  const destinoPorNivel = useMemo(() => {
    const map = new Map<number, Modulo[]>(); PLAN_DESTINO.malla.forEach(m => { const arr = map.get(m.nivel) || []; arr.push(m); map.set(m.nivel, arr); });
    return Array.from(map.entries()).sort((a,b)=>a[0]-b[0]);
  }, []);
  const toggle = (cod: string) => setAprobados(prev => prev.includes(cod) ? prev.filter(c => c !== cod) : [...prev, cod]);
  const sctReconocidos = PLAN_DESTINO.malla.filter(m => destinoReconocido.has(m.cod)).reduce((a, m) => a + m.sct, 0);
  return (
    <div style={{ fontFamily: "system-ui, Arial, sans-serif", padding: 16 }}>
      <h1 style={{ marginBottom: 12 }}>Comparador de Mallas ICOC (Demo mínima)</h1>
      <p style={{ marginTop: 0, color: "#555" }}>Funciona sin librerías externas. Luego puedes pegar tu App completa aquí.</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start" }}>
        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12, background: "#fff" }}>
          <div style={{ fontSize: 12, color: "#666" }}>Plan de Origen</div>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>{PLAN_ORIGEN.nombre}</div>
          {origenPorNivel.map(([nivel, modulos]) => (
            <div key={nivel} style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 12, color: "#666", marginBottom: 4 }}>Semestre {nivel}</div>
              <div style={{ border: "1px solid #eee", borderRadius: 8 }}>
                {modulos.map(m => (
                  <label key={m.cod} style={{ display: "flex", justifyContent: "space-between", padding: "8px 10px", borderBottom: "1px solid #f2f2f2" }}>
                    <span><input type="checkbox" checked={aprobados.includes(m.cod)} onChange={() => toggle(m.cod)} /> {" "}{m.nombre}</span>
                    <span style={{ fontWeight: 600 }}>{m.sct} SCT</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12, background: "#fff" }}>
          <div style={{ fontSize: 12, color: "#666" }}>Plan de Destino</div>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>{PLAN_DESTINO.nombre}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 8 }}>
            <div style={{ border: "1px solid #eee", borderRadius: 8, padding: 8 }}>
              <div style={{ fontSize: 12, color: "#666" }}>SCT reconocidos</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{sctReconocidos}</div>
            </div>
            <div style={{ border: "1px solid #eee", borderRadius: 8, padding: 8 }}>
              <div style={{ fontSize: 12, color: "#666" }}>Módulos reconocidos</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{Array.from(destinoReconocido).length}</div>
            </div>
            <div style={{ border: "1px solid #eee", borderRadius: 8, padding: 8 }}>
              <div style={{ fontSize: 12, color: "#666" }}>Pendientes</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{PLAN_DESTINO.malla.length - Array.from(destinoReconocido).length}</div>
            </div>
          </div>
          {destinoPorNivel.map(([nivel, modulos]) => (
            <div key={nivel} style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 12, color: "#666", marginBottom: 4 }}>Semestre {nivel}</div>
              <div style={{ border: "1px solid #eee", borderRadius: 8 }}>
                {modulos.map(m => {
                  const ok = destinoReconocido.has(m.cod);
                  return (
                    <div key={m.cod} style={{ display: "flex", justifyContent: "space-between", padding: "8px 10px", borderBottom: "1px solid #f2f2f2", background: ok ? "#e9fbe9" : "white" }}>
                      <span>{m.nombre}</span>
                      <span style={{ fontWeight: 600 }}>{m.sct} SCT</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <hr style={{ margin: "16px 0" }} />
      <details>
        <summary><strong>¿Cómo pego la versión institucional completa?</strong></summary>
        <ol>
          <li>Abre <code>src/App.tsx</code>.</li>
          <li>Reemplaza este contenido por tu App completa del canvas.</li>
          <li>Guarda y recarga el navegador.</li>
        </ol>
      </details>
    </div>
  );
}