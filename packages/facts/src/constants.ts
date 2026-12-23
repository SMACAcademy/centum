/**
 * Physical constants with the rounded values Centum's questions use (house rules §7), each with its source and
 * the date it was checked. Questions read constants from here; a literal constant in a generator is a bug.
 * Sources: the constants printed in the CBSE Physics sample question paper 2026-27, and the textbook's
 * appendix (2026-27 reprint). Re-check every session (docs/content-plan.md §1).
 */

export type FactId = 'e' | 'c' | 'h' | 'eps0' | 'k' | 'mu0' | 'me' | 'mp' | 'NA' | 'u_MeV' | 'g' | 'n_cu' | 'D_near' | 'u' | 'mp_u' | 'mn_u' | 'mH_u' | 'G' | 'M_earth' | 'R_earth' | 'P_atm' | 'sigma_SB' | 'b_wien' | 'R_gas' | 'k_B';

export interface Fact {
  id: FactId;
  symbol: string;
  value: number;
  unit: string;
  /** KaTeX source for the symbol = value with unit. */
  tex: string;
  source: string;
  /** YYYY-MM-DD */
  checked: string;
}

const SQP = 'CBSE Physics sample question paper 2026-27, constants list';
const APPENDIX = 'NCERT Physics 2026-27 reprint, appendix and text';
const CHECKED = '2026-11-27';
const NUCLEI = 'NCERT Physics Part II 2026-27 reprint, chapter 13 (atomic masses)';
const GRAVITATION = 'NCERT Physics Part I 2026-27 reprint, chapter 7 (Gravitation)';
const FLUIDS = 'NCERT Physics Part II 2026-27 reprint, chapter 9 (Mechanical Properties of Fluids)';
const THERMAL = 'NCERT Physics Part II 2026-27 reprint, chapter 10 (Thermal Properties of Matter)';

export const FACTS: Record<FactId, Fact> = {
  e: { id: 'e', symbol: 'e', value: 1.6e-19, unit: 'C', tex: 'e = 1.6\\times10^{-19}\\,\\mathrm{C}', source: SQP, checked: CHECKED },
  c: { id: 'c', symbol: 'c', value: 3e8, unit: 'm s^-1', tex: 'c = 3\\times10^{8}\\,\\mathrm{m\\,s^{-1}}', source: SQP, checked: CHECKED },
  h: { id: 'h', symbol: 'h', value: 6.63e-34, unit: 'J s', tex: 'h = 6.63\\times10^{-34}\\,\\mathrm{J\\,s}', source: SQP, checked: CHECKED },
  eps0: {
    id: 'eps0',
    symbol: 'ε₀',
    value: 8.854e-12,
    unit: 'C^2 N^-1 m^-2',
    tex: '\\varepsilon_0 = 8.854\\times10^{-12}\\,\\mathrm{C^2\\,N^{-1}\\,m^{-2}}',
    source: SQP,
    checked: CHECKED,
  },
  k: {
    id: 'k',
    symbol: '1/(4πε₀)',
    value: 9e9,
    unit: 'N m^2 C^-2',
    tex: '\\tfrac{1}{4\\pi\\varepsilon_0} = 9\\times10^{9}\\,\\mathrm{N\\,m^2\\,C^{-2}}',
    source: APPENDIX,
    checked: CHECKED,
  },
  mu0: {
    id: 'mu0',
    symbol: 'μ₀',
    value: 4 * Math.PI * 1e-7,
    unit: 'T m A^-1',
    tex: '\\mu_0 = 4\\pi\\times10^{-7}\\,\\mathrm{T\\,m\\,A^{-1}}',
    source: SQP,
    checked: CHECKED,
  },
  me: { id: 'me', symbol: 'mₑ', value: 9.1e-31, unit: 'kg', tex: 'm_e = 9.1\\times10^{-31}\\,\\mathrm{kg}', source: SQP, checked: CHECKED },
  mp: { id: 'mp', symbol: 'mₚ', value: 1.7e-27, unit: 'kg', tex: 'm_p = 1.7\\times10^{-27}\\,\\mathrm{kg}', source: SQP, checked: CHECKED },
  NA: {
    id: 'NA',
    symbol: 'N_A',
    value: 6.023e23,
    unit: 'mol^-1',
    tex: 'N_A = 6.023\\times10^{23}\\,\\mathrm{mol^{-1}}',
    source: SQP,
    checked: CHECKED,
  },
  u_MeV: { id: 'u_MeV', symbol: '1 u', value: 931.5, unit: 'MeV/c^2', tex: '1\\,\\mathrm{u} = 931.5\\,\\mathrm{MeV}/c^2', source: APPENDIX, checked: CHECKED },
  g: {
    id: 'g',
    symbol: 'g',
    value: 9.8,
    unit: 'm s^-2',
    tex: 'g = 9.8\\,\\mathrm{m\\,s^{-2}}',
    source: `${APPENDIX} (house rule: questions using 10 m s^-2 must say so)`,
    checked: CHECKED,
  },
  n_cu: {
    id: 'n_cu',
    symbol: 'n',
    value: 8.5e28,
    unit: 'm^-3',
    tex: 'n = 8.5\\times10^{28}\\,\\mathrm{m^{-3}}',
    source: 'NCERT Physics Part I 2026-27 reprint, chapter 3 (free electrons in copper, one per atom)',
    checked: '2026-11-28',
  },
  D_near: {
    id: 'D_near',
    symbol: 'D',
    value: 25,
    unit: 'cm',
    tex: 'D = 25\\,\\mathrm{cm}',
    source: 'NCERT Physics Part II 2026-27 reprint, chapter 9 (least distance of distinct vision, the near point of a normal eye)',
    checked: '2026-11-28',
  },
  u: {
    id: 'u',
    symbol: '1 u',
    value: 1.660539e-27,
    unit: 'kg',
    tex: '1\\,\\mathrm{u} = 1.660539\\times10^{-27}\\,\\mathrm{kg}',
    source: NUCLEI,
    checked: '2026-12-11',
  },
  mp_u: { id: 'mp_u', symbol: 'mₚ', value: 1.00727, unit: 'u', tex: 'm_p = 1.00727\\,\\mathrm{u}', source: NUCLEI, checked: '2026-12-11' },
  mn_u: { id: 'mn_u', symbol: 'mₙ', value: 1.008665, unit: 'u', tex: 'm_n = 1.008665\\,\\mathrm{u}', source: NUCLEI, checked: '2026-12-11' },
  mH_u: {
    id: 'mH_u',
    symbol: 'm_H',
    value: 1.007825,
    unit: 'u',
    tex: 'm_H = 1.007825\\,\\mathrm{u}',
    source: `${NUCLEI} (hydrogen atom, used with atomic masses)`,
    checked: '2026-12-11',
  },
  G: {
    id: 'G',
    symbol: 'G',
    value: 6.67e-11,
    unit: 'N m^2 kg^-2',
    tex: 'G = 6.67\\times10^{-11}\\,\\mathrm{N\\,m^2\\,kg^{-2}}',
    source: GRAVITATION,
    checked: '2026-12-23',
  },
  // The rounded values the textbook’s gravitation exercises and appendix use. With them GM/R² = 9.77 m s^-2, so a
  // question gives either g and R or G, M and R, never both.
  M_earth: {
    id: 'M_earth',
    symbol: 'M_E',
    value: 6.0e24,
    unit: 'kg',
    tex: 'M_E = 6.0\\times10^{24}\\,\\mathrm{kg}',
    source: GRAVITATION,
    checked: '2026-12-23',
  },
  R_earth: {
    id: 'R_earth',
    symbol: 'R_E',
    value: 6.4e6,
    unit: 'm',
    tex: 'R_E = 6.4\\times10^{6}\\,\\mathrm{m}',
    source: GRAVITATION,
    checked: '2026-12-23',
  },
  // The value the chapter's worked numbers use for 1 atm (its text also gives 1.013 × 10⁵ Pa). Questions print it.
  P_atm: {
    id: 'P_atm',
    symbol: 'P₀',
    value: 1.01e5,
    unit: 'Pa',
    tex: 'P_0 = 1.01\\times10^{5}\\,\\mathrm{Pa}',
    source: FLUIDS,
    checked: '2026-12-23',
  },
  sigma_SB: {
    id: 'sigma_SB',
    symbol: 'σ',
    value: 5.67e-8,
    unit: 'W m^-2 K^-4',
    tex: '\\sigma = 5.67\\times10^{-8}\\,\\mathrm{W\\,m^{-2}\\,K^{-4}}',
    source: THERMAL,
    checked: '2026-12-23',
  },
  b_wien: {
    id: 'b_wien',
    symbol: 'b',
    value: 2.9e-3,
    unit: 'm K',
    tex: 'b = 2.9\\times10^{-3}\\,\\mathrm{m\\,K}',
    source: THERMAL,
    checked: '2026-12-23',
  },
  // The textbook rounds it to 8.31 (chapter 10) and 8.3 (an exercise of chapter 11). A question prints the value it uses.
  R_gas: {
    id: 'R_gas',
    symbol: 'R',
    value: 8.314,
    unit: 'J mol^-1 K^-1',
    tex: 'R = 8.314\\,\\mathrm{J\\,mol^{-1}\\,K^{-1}}',
    source: 'CODATA 2018 molar gas constant, 8.314 462 618 J mol^-1 K^-1, rounded to four figures',
    checked: '2026-12-23',
  },
  // Equal to R/N_A of the two facts above to 0.03%.
  k_B: {
    id: 'k_B',
    symbol: 'k_B',
    value: 1.38e-23,
    unit: 'J K^-1',
    tex: 'k_B = 1.38\\times10^{-23}\\,\\mathrm{J\\,K^{-1}}',
    source: 'NCERT Physics Part II 2026-27 reprint, chapter 12 (Kinetic Theory)',
    checked: '2026-12-23',
  },
};

export function fact(id: FactId): Fact {
  return FACTS[id];
}
