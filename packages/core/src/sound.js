// Opt-in paper sounds for paged editions, synthesized with the Web Audio API: no audio files, no network.
// Every sound is shaped noise from a seeded generator that restarts on each play, so a given transition always sounds the same.
// The script only runs after the reader presses the sound button (browsers require a click before audio can start).
export const soundScript = `(() => {
  const root = document.querySelector(".np-pages");
  const btn = document.querySelector(".np-sound");
  if (!root || !btn) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { btn.hidden = true; return; }
  const kind = root.dataset.transition;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let ctx, on = false, seed = 1;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const noise = (dur) => {
    const n = Math.max(1, (ctx.sampleRate * dur) | 0), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = rnd() * 2 - 1;
    return buf;
  };
  const burst = (t, dur, { f = 3000, q = 0.8, g = 0.3, type = "bandpass", attack = 0.005 } = {}) => {
    const src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), amp = ctx.createGain();
    src.buffer = noise(dur);
    flt.type = type; flt.frequency.value = f; flt.Q.value = q;
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(g, t + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(amp); amp.connect(ctx.destination);
    src.start(t);
  };
  const crackle = (t, span, count, g) => {
    for (let i = 0; i < count; i++) burst(t + rnd() * span, 0.012 + rnd() * 0.02, { f: 2500 + rnd() * 4500, q: 2, g: g * (0.4 + rnd() * 0.6) });
  };
  const sounds = {
    turn: (t) => { burst(t, 0.35, { f: 1800, q: 0.6, g: 0.28, attack: 0.04 }); crackle(t, 0.3, 6, 0.18); burst(t + 0.28, 0.2, { f: 900, g: 0.1 }); },
    fade: (t) => burst(t, 0.7, { f: 1400, q: 0.4, g: 0.12, attack: 0.25 }),
    fold: (t) => { burst(t, 0.12, { f: 220, type: "lowpass", g: 0.3 }); crackle(t, 0.5, 18, 0.25); burst(t + 0.05, 0.5, { f: 3200, q: 0.5, g: 0.12, attack: 0.1 }); },
    flip: (t) => { burst(t, 0.25, { f: 2400, g: 0.25, attack: 0.02 }); crackle(t + 0.1, 0.3, 8, 0.2); },
    slide: (t) => burst(t, 0.45, { f: 1200, q: 0.3, g: 0.22, attack: 0.12 }),
    press: (t) => { burst(t, 0.09, { f: 140, type: "lowpass", g: 0.5, attack: 0.002 }); burst(t + 0.02, 0.25, { f: 4000, q: 1, g: 0.1 }); crackle(t + 0.05, 0.2, 5, 0.15); },
  };
  const play = () => {
    if (!on || reduced.matches) return;
    seed = 1;
    (sounds[kind] || sounds.turn)(ctx.currentTime + 0.02);
  };
  btn.addEventListener("click", () => {
    on = !on;
    if (on && !ctx) ctx = new AC();
    if (on) ctx.resume();
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? "Sound on" : "Sound off";
    play();
  });
  addEventListener("hashchange", play);
})();`;
