import { fact } from "@centum/facts";

/**
 * The values both gravitation models use: G, the Earth's mass and its radius, as the Class XI chapter gives them.
 * They make GM/R² = 9.77 m/s², while g in class is 9.8 (fact g). Each scene keeps to one of the two and says which:
 * the scenes about g start from 9.8, the scenes about orbits, fields and energies from G and the masses.
 */
export const GRAV_G = 6.67e-11;
export const GRAV_EARTH_MASS = 6.0e24;
export const GRAV_EARTH_RADIUS_KM = 6400;
/** g at the Earth's surface, m/s² (fact g). */
export const GRAV_SURFACE_G = fact("g").value;
/** GM of the Earth, m³/s²: 4.002 × 10¹⁴. */
export const GRAV_GM = GRAV_G * GRAV_EARTH_MASS;
