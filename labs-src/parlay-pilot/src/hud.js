// Everything that touches the on-screen overlay (score, bankroll bar, messages).

const RING_LENGTH = 2 * Math.PI * 42;

export class Hud {
  constructor() {
    const $ = (id) => document.getElementById(id);
    this.level = $('level');
    this.distance = $('distance');
    this.boosts = $('boosts');
    this.bank = $('bank');
    this.ring = $('ring');
    this.toastEl = $('toast');
    this.toastTitle = $('toastTitle');
    this.toastSub = $('toastSub');
    this.start = $('start');
    this.over = $('over');
    this.startBest = $('startBest');
    this.overBest = $('overBest');
    this.overDistance = $('overDistance');
    this.overBoosts = $('overBoosts');
    this.overLevel = $('overLevel');
    this.last = {};
    this.toastTimer = null;
    this.ring.style.strokeDasharray = RING_LENGTH;
  }

  // only touch the page when a value actually changed
  set(key, value, apply) {
    if (this.last[key] !== value) {
      this.last[key] = value;
      apply(value);
    }
  }

  update(g) {
    this.set('level', g.level, (v) => (this.level.textContent = v));
    this.set('distance', Math.floor(g.distance), (v) => (this.distance.textContent = v));
    this.set('boosts', g.boosts, (v) => (this.boosts.textContent = v));

    const bank = Math.round(g.energy * 2) / 2;
    this.set('bank', bank, (v) => {
      this.bank.style.width = v + '%';
      this.bank.classList.toggle('low', v < 50);
      this.bank.classList.toggle('critical', v < 30);
    });

    const progress = (g.distance % g.levelLength) / g.levelLength;
    this.set('ring', Math.round(progress * 200), (v) => {
      this.ring.style.strokeDashoffset = RING_LENGTH * (1 - v / 200);
    });
  }

  flashBankroll() {
    const el = this.bank.parentElement;
    el.classList.remove('hit');
    void el.offsetWidth; // restart the animation
    el.classList.add('hit');
  }

  toast(title, sub) {
    this.toastTitle.textContent = title;
    this.toastSub.textContent = sub;
    this.toastEl.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl.classList.remove('show'), 2200);
  }

  showStart(best) {
    this.startBest.textContent = best ? `Best distance: ${best}` : '';
    this.start.classList.remove('is-hidden');
  }

  hideStart() {
    this.start.classList.add('is-hidden');
  }

  showOver({ distance, boosts, level, best, isNewBest }) {
    this.overDistance.textContent = Math.floor(distance);
    this.overBoosts.textContent = boosts;
    this.overLevel.textContent = level;
    this.overBest.textContent = isNewBest ? 'New personal best!' : `Best distance: ${best}`;
    this.over.classList.remove('is-hidden');
  }

  hideOver() {
    this.over.classList.add('is-hidden');
  }
}
