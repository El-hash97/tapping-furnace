export const MF_STAGES = [
  { key: 'charging',   label: 'Charging',        tap: false },
  { key: 'heatingUp',  label: 'Heating Up',      tap: false },
  { key: 'sample',     label: 'Sample',           tap: false },
  { key: 'adjust',     label: 'Adjust',           tap: false },
  { key: 'sampleAdj',  label: 'Sample Adjust',   tap: false },
  { key: 'cekTemp',    label: 'Cek Temperature', tap: false },
  { key: 'buangTerak', label: 'Buang Terak',      tap: false },
  { key: 'tapping1',   label: 'Tapping 1',        tap: true  },
  { key: 'tapping2',   label: 'Tapping 2',        tap: true  },
];

export const LF_STAGES = [
  { key: 'charging',   label: 'Charging',        tap: false },
  { key: 'heatingUp',  label: 'Heating Up',      tap: false },
  { key: 'sample',     label: 'Sample',           tap: false },
  { key: 'adjust',     label: 'Adjust',           tap: false },
  { key: 'sampleAdj',  label: 'Sample Adjust',   tap: false },
  { key: 'cekTemp',    label: 'Cek Temperature', tap: false },
  { key: 'buangTerak', label: 'Buang Terak',      tap: false },
  { key: 'tapping1',   label: 'Tapping 1',        tap: true  },
];

export const STAGE_META = [
  { key: 'charging',   label: 'Charging',        lf: true  },
  { key: 'heatingUp',  label: 'Heating Up',      lf: true  },
  { key: 'sample',     label: 'Sample',           lf: true  },
  { key: 'adjust',     label: 'Adjust',           lf: true  },
  { key: 'sampleAdj',  label: 'Sample Adjust',   lf: true  },
  { key: 'cekTemp',    label: 'Cek Temperature', lf: true  },
  { key: 'buangTerak', label: 'Buang Terak',      lf: true  },
  { key: 'tapping1',   label: 'Tapping 1',        lf: true  },
  { key: 'tapping2',   label: 'Tapping 2',        lf: false },
];

export const FURNACE_DEFS = [
  { id: 'MF1', type: 'MF', on: true  },
  { id: 'MF2', type: 'MF', on: true  },
  { id: 'MF3', type: 'MF', on: true  },
  { id: 'LF4', type: 'LF', on: true  },
  { id: 'LF5', type: 'LF', on: false },
];

export const FURNACE_COLORS = {
  MF1: '#ec4899', MF2: '#eab308', MF3: '#f97316',
  LF4: '#22c55e', LF5: '#06b6d4',
};

export const FURNACE_SHORT = {
  MF1: '1', MF2: '2', MF3: '3', LF4: '4', LF5: '5',
};

export const PROD_COLORS = {
  TR: "#818cf8",
  KAI: "#34d399",
  CRANK: "#fb923c",
};

export const STATUS_LABELS = {
  idle: 'Idle', running: 'Berjalan', paused: 'Paused',
  ready: 'Siap', tapping: 'Tapping', cooling: 'Menunggu',
};

export const DEFAULT_DUR_MF = {
  charging: 8, heatingUp: 30, sample: 5, adjust: 6,
  sampleAdj: 5, cekTemp: 4, buangTerak: 4, tapping1: 5, tapping2: 5,
};

export const DEFAULT_DUR_LF = {
  charging: 8, heatingUp: 30, sample: 5, adjust: 6,
  sampleAdj: 5, cekTemp: 4, buangTerak: 4, tapping1: 5,
};

export function getStages(type) {
  return type === 'MF' ? MF_STAGES : LF_STAGES;
}

export function durSec(key, type, durMF, durLF) {
  return ((type === 'LF' ? durLF : durMF)[key] || 5) * 60;
}

export function totalSec(type, durMF, durLF) {
  return getStages(type).reduce((s, st) => s + durSec(st.key, type, durMF, durLF), 0);
}

export function fmtMSS(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

export function fmtHMS(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
