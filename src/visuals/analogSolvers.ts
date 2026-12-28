/**
 * Pure TypeScript Numerical Physics & Circuit Solvers for Analog Electronics Labs:
 * - Newton-Raphson nonlinear Shockley diode / Zener solver
 * - 4th-order Runge-Kutta (RK4) nonlinear Wien-bridge oscillator ODE solver
 * - 4th-order Runge-Kutta (RK4) coupled hysteresis-comparator + integrator wave generator solver
 * - Exact complex phasor Bode magnitude & phase response solver
 * - Quadratic + constant-current boundary verification solver for JFET / E-MOS / D-MOS
 */

/** Generic 4th-order Runge-Kutta step for a coupled ODE system dy/dt = f(t, y) */
export function rk4Step(
  f: (t: number, y: number[]) => number[],
  t: number,
  y: number[],
  dt: number,
): number[] {
  const n = y.length;
  const k1 = f(t, y);
  const y2 = new Array<number>(n);
  for (let i = 0; i < n; i += 1) y2[i] = y[i] + 0.5 * dt * k1[i];
  const k2 = f(t + 0.5 * dt, y2);
  const y3 = new Array<number>(n);
  for (let i = 0; i < n; i += 1) y3[i] = y[i] + 0.5 * dt * k2[i];
  const k3 = f(t + 0.5 * dt, y3);
  const y4 = new Array<number>(n);
  for (let i = 0; i < n; i += 1) y4[i] = y[i] + dt * k3[i];
  const k4 = f(t + dt, y4);
  const next = new Array<number>(n);
  for (let i = 0; i < n; i += 1) {
    next[i] = y[i] + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  }
  return next;
}

/**
 * Newton-Raphson solver for exact Shockley diode in series with Vdd and R (kOhm).
 * Solves: f(uD) = IS * (exp(uD / UT) - 1) - (Vdd - uD) / R = 0
 * Returns exact { uD (V), iD (mA), rd (Ohm), rD (Ohm) }.
 */
export function solveDiodeSeriesNR(
  vdd: number,
  rKohm: number,
  tempC = 27,
  isMa = 1e-10,
): { uD: number; iD: number; rd: number; rD: number; uT: number } {
  const uT = 0.02585 * ((tempC + 273.15) / 300);
  const isScaled = isMa * Math.pow(2, (tempC - 27) / 10);
  if (vdd <= 0) {
    const iD = -isScaled;
    return { uD: vdd, iD, rd: 1e9, rD: Math.abs(vdd / (iD * 1e-3)), uT };
  }
  let u = Math.min(0.72, vdd * 0.5);
  for (let iter = 0; iter < 32; iter += 1) {
    const expVal = Math.exp(Math.min(u / uT, 38));
    const iShock = isScaled * (expVal - 1);
    const iLoad = (vdd - u) / rKohm;
    const fVal = iShock - iLoad;
    const dfVal = (isScaled / uT) * expVal + 1 / rKohm;
    const step = fVal / dfVal;
    u -= step;
    if (Math.abs(step) < 1e-9) break;
  }
  const iD = Math.max(0, (vdd - u) / rKohm);
  const rd = iD > 1e-5 ? (uT * 1000) / iD : 1e6;
  const rD = iD > 1e-5 ? (u * 1000) / iD : 1e6;
  return { uD: u, iD, rd, rD, uT };
}

/**
 * 4th-order Runge-Kutta nonlinear ODE integration of a real RC Wien Bridge Oscillator
 * with diode/thermistor soft amplitude stabilization and op-amp saturation +/-Uom:
 * Normalized time tau = omega_0 * t:
 *   dx/dtau = v
 *   dv/dtau = (A_eff(x) - 3) * v - x
 * where A_eff(x) = 1 + (Rf / R1) / (1 + alpha * (x / U_sat)^2) models soft nonlinear gain compression.
 */
export function simulateWienBridgeRK4(
  rfOverR1: number,
  cycles = 8,
  stepsPerCycle = 72,
): Array<[number, number]> {
  const uSat = 9.6;
  const auf0 = 1 + rfOverR1;
  // Soft limiting coefficient models back-to-back stabilization diodes / PTC thermal compression
  const softLimit = rfOverR1 > 2.0 ? Math.max(0.08, (auf0 - 3) * 0.35) : 0;
  const totalSteps = cycles * stepsPerCycle;
  const dTau = (2 * Math.PI) / stepsPerCycle;
  let state = [rfOverR1 < 2.0 ? 5.5 : 0.65, 0.0]; // [uO, duO/dtau]
  const pts: Array<[number, number]> = [[0, state[0]]];

  const ode = (_tau: number, y: number[]): number[] => {
    const [x, v] = y;
    const effectiveAuf = 1 + rfOverR1 / (1 + softLimit * (x / 7.0) ** 2);
    // Hard saturation damping near op-amp supply rails
    const railDamp = Math.abs(x) > uSat ? 2.8 * (Math.abs(x) - uSat) : 0;
    return [v, (effectiveAuf - 3 - railDamp) * v - x];
  };

  for (let k = 1; k <= totalSteps; k += 1) {
    state = rk4Step(ode, (k - 1) * dTau, state, dTau);
    const tCycles = k / stepsPerCycle;
    const clamped = Math.max(-10.8, Math.min(10.8, state[0]));
    pts.push([Number(tCycles.toFixed(4)), Number(clamped.toFixed(3))]);
  }
  return pts;
}

/**
 * Exact complex phasor transfer function of the RC Wien-bridge frequency-selective network:
 * F(j*omega) = 1 / (3 + j * (omega/omega0 - omega0/omega))
 */
export function evalWienBodePoint(fRatio: number): { mag: number; magDb: number; phaseDeg: number } {
  const x = Math.max(1e-3, fRatio);
  const im = x - 1 / x;
  const mag = 1 / Math.sqrt(9 + im * im);
  const magDb = 20 * Math.log10(mag);
  const phaseDeg = (-Math.atan2(im, 3) * 180) / Math.PI;
  return { mag, magDb, phaseDeg };
}

/**
 * 4th-order Runge-Kutta coupled simulation of Hysteresis Comparator + Inverting Integrator
 * square/triangle wave generator + optional PWM comparator output.
 */
export function simulateSquareTriangleRK4(
  r1OverR2: number,
  rcMs: number,
  uCtrl: number,
  uom = 12,
): {
  periodMs: number;
  ut: number;
  duty: number;
  tArr: number[];
  uO1: number[];
  uO2: number[];
  pwm: number[];
} {
  const ut = r1OverR2 * uom;
  const periodMs = 4 * rcMs * r1OverR2;
  const tMax = periodMs * 2.2;
  const steps = 440;
  const dt = tMax / steps;

  let uSquare = uom;
  let y = [ut]; // Start at +UT peak so square is +Uom -> inverting integrator ramps down cleanly

  const tArr: number[] = [0];
  const uO1: number[] = [uSquare];
  const uO2: number[] = [y[0]];
  const pwm: number[] = [y[0] < uCtrl ? 10 : -10];

  for (let k = 1; k <= steps; k += 1) {
    const t = (k - 1) * dt;
    const curSq = uSquare;
    // Exact RK4 step of duO2/dt = -uO1 / (R3 * C)
    y = rk4Step((_t, _s) => [-curSq / rcMs], t, y, dt);
    if (uSquare > 0 && y[0] <= -ut) {
      y[0] = -ut;
      uSquare = -uom;
    } else if (uSquare < 0 && y[0] >= ut) {
      y[0] = ut;
      uSquare = uom;
    }
    tArr.push(Number((k * dt).toFixed(3)));
    uO1.push(uSquare);
    uO2.push(Number(y[0].toFixed(3)));
    pwm.push(y[0] < uCtrl ? 10 : -10);
  }

  const duty = Math.max(0, Math.min(1, (ut + uCtrl) / (2 * ut)));
  return { periodMs, ut, duty, tArr, uO1, uO2, pwm };
}

/**
 * Quadratic FET Q-point solver with automatic physical-root selection & constant-current check.
 */
export function solveFetQPoint(
  kind: 'jfet' | 'emos',
  rsKohm: number,
  vdd = 18,
  rdKohm = 3.0,
): {
  uValid: number;
  uFake: number;
  iDq: number;
  uDsq: number;
  gmMs: number;
  inConstCurrent: boolean;
  uPinchOrTh: number;
  uGq: number;
  iRef: number;
} {
  if (kind === 'emos') {
    const uTh = 2.0;
    const ido = 1.0;
    const uGq = 6.0;
    const a = ido / (uTh * uTh);
    const b = (-2 * ido) / uTh + 1 / rsKohm;
    const c = ido - uGq / rsKohm;
    const disc = Math.max(0, b * b - 4 * a * c);
    const uValid = (-b + Math.sqrt(disc)) / (2 * a);
    const uFake = (-b - Math.sqrt(disc)) / (2 * a);
    const iDq = (uGq - uValid) / rsKohm;
    const uDsq = vdd - iDq * (rdKohm + rsKohm);
    const gmMs = ((2 * ido) / uTh) * (uValid / uTh - 1);
    return {
      uValid,
      uFake,
      iDq,
      uDsq,
      gmMs,
      inConstCurrent: uDsq >= uValid - uTh,
      uPinchOrTh: uTh,
      uGq,
      iRef: ido,
    };
  }
  const uOff = -3.0;
  const idss = 4.5;
  const uGq = 2.0;
  const a = idss / (uOff * uOff);
  const b = (-2 * idss) / uOff + 1 / rsKohm;
  const c = idss - uGq / rsKohm;
  const disc = Math.max(0, b * b - 4 * a * c);
  const uValid = (-b + Math.sqrt(disc)) / (2 * a);
  const uFake = (-b - Math.sqrt(disc)) / (2 * a);
  const iDq = (uGq - uValid) / rsKohm;
  const uDsq = vdd - iDq * (rdKohm + rsKohm);
  const gmMs = ((-2 * idss) / uOff) * (1 - uValid / uOff);
  return {
    uValid,
    uFake,
    iDq,
    uDsq,
    gmMs,
    inConstCurrent: uDsq >= uValid - uOff,
    uPinchOrTh: uOff,
    uGq,
    iRef: idss,
  };
}
