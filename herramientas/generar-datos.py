#!/usr/bin/env python3
"""Genera datos/<turno>.json a partir de la carpeta pdf/.

Uso (desde la carpeta del portal):
    python3 herramientas/generar-datos.py                 # solo lee los PDF
    python3 herramientas/generar-datos.py subrutas.json   # agrega colonias

Cada PDF de subruta debe llamarse <ruta><letra>.pdf, por ejemplo 1c.pdf.
El PDF de la ruta completa (opcional) se llama ruta-<n>.pdf, por ejemplo ruta-1.pdf.
"""
import json, os, re, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
colonias = {}
if len(sys.argv) > 1:
    with open(sys.argv[1], encoding="utf-8") as f:
        fuente = json.load(f)
    for turno, filas in fuente.items():
        for fila in filas:
            colonias[(turno, fila["subruta"].upper())] = fila.get("colonias", [])

with open(os.path.join(BASE, "config.json"), encoding="utf-8") as f:
    config = json.load(f)

for turno in config["turnos"]:
    tid = turno["id"]
    carpeta = os.path.join(BASE, "pdf", tid)
    rutas = {}
    completas = set()
    for nombre in sorted(os.listdir(carpeta)) if os.path.isdir(carpeta) else []:
        m = re.fullmatch(r"(\d+)([a-z])\.pdf", nombre.lower())
        if m:
            sub = m.group(1) + m.group(2).upper()
            rutas.setdefault(int(m.group(1)), []).append(
                {"id": sub, "colonias": colonias.get((tid, sub), [])})
            continue
        m = re.fullmatch(r"ruta-(\d+)\.pdf", nombre.lower())
        if m:
            completas.add(int(m.group(1)))
    datos = {"rutas": []}
    for n in sorted(set(rutas) | completas):
        datos["rutas"].append({
            "ruta": n,
            "rutaCompleta": n in completas,
            "subrutas": sorted(rutas.get(n, []), key=lambda s: s["id"]),
        })
    os.makedirs(os.path.join(BASE, "datos"), exist_ok=True)
    with open(os.path.join(BASE, "datos", tid + ".json"), "w", encoding="utf-8") as f:
        json.dump(datos, f, ensure_ascii=False, indent=2)
    total = sum(len(r["subrutas"]) for r in datos["rutas"])
    print(f"{tid}: {len(datos['rutas'])} rutas, {total} subrutas")
