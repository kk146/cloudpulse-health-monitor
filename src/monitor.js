export function diffEnvKeys(previewKeys, prodKeys) {
  const pSet = new Set(previewKeys);
  const rSet = new Set(prodKeys);
  return {
    missingInProd: [...pSet].filter((k) => !rSet.has(k)).sort(),
    missingInPreview: [...rSet].filter((k) => !pSet.has(k)).sort(),
  };
}

export function createHealthMonitor({ failureThreshold = 2 } = {}) {
  const state = new Map();
  const incidents = [];

  return {
    recordProbe({ service, status, latencyMs, at = new Date().toISOString() }) {
      const ok = status >= 200 && status < 400;
      const cur = state.get(service) ?? { consecutiveFailures: 0, healthy: true };
      if (ok) {
        cur.consecutiveFailures = 0;
        cur.healthy = true;
      } else {
        cur.consecutiveFailures += 1;
        if (cur.consecutiveFailures >= failureThreshold && cur.healthy) {
          cur.healthy = false;
          incidents.push({ service, status, latencyMs, at, reason: 'consecutive_failures' });
        }
      }
      cur.lastStatus = status;
      cur.lastLatencyMs = latencyMs;
      state.set(service, cur);
      return { ...cur };
    },
    getIncidents: () => [...incidents],
    getStatus: (service) => state.get(service) ?? null,
  };
}
