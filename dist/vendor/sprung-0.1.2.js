/* sprungdesign 0.1.2 · https://github.com/heyadam/sprung · standalone solver
MIT License

Copyright (c) 2026 heyadam <me@heyadam.com>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
//#region src/solver.ts
/**
* Solve the damped harmonic oscillator in closed form.
*
* Models `m·x″ + c·x′ + k·x = 0` relative to the target, split into the three
* damping regimes. The result is frame-rate independent and side-effect free:
* `at(t)` is a pure function of elapsed seconds, so the same trajectory is
* reproducible regardless of how often it is sampled.
*
* Ported verbatim from the validated reference (`spring-tuner.jsx`); the math is
* checked against an independent RK4 integration in `test/solver.rk4.test.ts`.
*/
function createSpring(config = {}) {
	const { stiffness = 180, damping = 12, mass = 1, from = 0, to = 0, velocity = 0, restDistance = .05, restVelocity = .05 } = config;
	if (!(Number.isFinite(stiffness) && Number.isFinite(damping) && Number.isFinite(mass) && Number.isFinite(from) && Number.isFinite(to) && Number.isFinite(velocity) && Number.isFinite(restDistance) && Number.isFinite(restVelocity))) throw new RangeError("createSpring: all numeric options must be finite numbers");
	if (stiffness <= 0) throw new RangeError(`createSpring: stiffness must be > 0 (got ${stiffness})`);
	if (mass <= 0) throw new RangeError(`createSpring: mass must be > 0 (got ${mass})`);
	if (damping < 0) throw new RangeError(`createSpring: damping must be >= 0 (got ${damping})`);
	const w0 = Math.sqrt(stiffness / mass);
	const zeta = damping / (2 * Math.sqrt(stiffness * mass));
	const d0 = from - to;
	const v0 = velocity;
	function state(x, v) {
		const done = Math.abs(x - to) < restDistance && Math.abs(v) < restVelocity;
		return {
			value: done ? to : x,
			velocity: done ? 0 : v,
			done
		};
	}
	let at;
	if (zeta < 1) {
		const wd = w0 * Math.sqrt(1 - zeta * zeta);
		const a = zeta * w0;
		const c2 = (v0 + a * d0) / wd;
		const vCos = -a * d0 + c2 * wd;
		const vSin = -a * c2 - d0 * wd;
		at = (t) => {
			const e = Math.exp(-a * t);
			const angle = wd * t;
			const cos = Math.cos(angle);
			const sin = Math.sin(angle);
			return state(to + e * (d0 * cos + c2 * sin), e * (vCos * cos + vSin * sin));
		};
	} else if (zeta === 1) {
		const k = v0 + w0 * d0;
		at = (t) => {
			const e = Math.exp(-w0 * t);
			const offset = d0 + k * t;
			return state(to + e * offset, e * (k - w0 * offset));
		};
	} else {
		const s = w0 * Math.sqrt(zeta * zeta - 1);
		const r1 = -zeta * w0 + s;
		const r2 = -zeta * w0 - s;
		const c1 = (v0 - r2 * d0) / (r1 - r2);
		const cc2 = d0 - c1;
		at = (t) => {
			const e1 = Math.exp(r1 * t);
			const e2 = Math.exp(r2 * t);
			return state(to + c1 * e1 + cc2 * e2, c1 * r1 * e1 + cc2 * r2 * e2);
		};
	}
	return {
		zeta,
		w0,
		at
	};
}
//#endregion
export {createSpring}
