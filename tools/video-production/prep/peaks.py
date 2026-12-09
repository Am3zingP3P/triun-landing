"""s16le mono PCM on stdin -> JSON list of N peak values (0..1), one per pixel column."""
import argparse, json, sys
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument("--px", type=int, required=True); a = ap.parse_args()
x = np.frombuffer(sys.stdin.buffer.read(), dtype="<i2").astype(np.float32) / 32768.0
if x.size == 0:
    print(json.dumps([0] * a.px)); sys.exit()
edges = np.linspace(0, x.size, a.px + 1).astype(int)
pk = np.array([np.abs(x[edges[i]:max(edges[i] + 1, edges[i + 1])]).max() for i in range(a.px)])
pk = pk / max(pk.max(), 1e-6)
print(json.dumps([round(float(v), 3) for v in pk]))
