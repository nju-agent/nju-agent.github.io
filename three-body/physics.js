// Planar three-body system. G = 1 and each star has unit mass.
// A symmetric fourth-order composition of velocity Verlet with Plummer softening.
(function () {
  'use strict';
  const dt = 1 / 800;
  const outer = dt / (2 - Math.cbrt(2));
  class System {
    constructor(vx, vy, spin, softening) {
      this.e2 = softening * softening;
      this.stars = [
        { x: -1, y: 0, vx, vy: vy - spin },
        { x:  1, y: 0, vx, vy: vy + spin },
        { x:  0, y: 0, vx: -2 * vx, vy: -2 * vy }
      ];
      this.accelerate();
    }
    accelerate() {
      const stars = this.stars;
      for (const star of stars) star.ax = star.ay = 0;
      for (let i = 0; i < 2; i++) {
        const a = stars[i];
        for (let j = i + 1; j < 3; j++) {
          const b = stars[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const r2 = dx*dx + dy*dy + this.e2;
          const inv = 1 / (r2 * Math.sqrt(r2));
          a.ax += dx * inv;
          a.ay += dy * inv;
          b.ax -= dx * inv;
          b.ay -= dy * inv;
        }
      }
    }
    step() {
      // A negative middle step cancels the leading integration error.
      this.verlet(outer);
      this.verlet(dt - 2 * outer);
      this.verlet(outer);
    }
    verlet(h) {
      for (const star of this.stars) {
        star.vx += star.ax * h / 2;
        star.vy += star.ay * h / 2;
        star.x += star.vx * h;
        star.y += star.vy * h;
      }
      this.accelerate();
      for (const star of this.stars) {
        star.vx += star.ax * h / 2;
        star.vy += star.ay * h / 2;
      }
    }
  }
  window.ThreeBody = { System, dt };
})();
