/* =====================================================================
   audio.js — tiny procedural background melody using the Web Audio API.
   No external audio files needed. Exposes window.GameAudio with
   start()/stop()/toggle() so game.js can stay focused on the story.
   ===================================================================== */

const GameAudio = (() => {
  let audioCtx = null;
  let musicOn = true;
  let musicTimer = null;

  const melody = [
    { n: 'C5', d: 0.32 }, { n: 'E5', d: 0.32 }, { n: 'G5', d: 0.32 }, { n: 'B5', d: 0.32 },
    { n: 'A5', d: 0.32 }, { n: 'G5', d: 0.32 }, { n: 'E5', d: 0.32 }, { n: 'D5', d: 0.32 },
    { n: 'C5', d: 0.32 }, { n: 'D5', d: 0.32 }, { n: 'E5', d: 0.32 }, { n: 'C5', d: 0.64 },
    { n: 'G5', d: 0.32 }, { n: 'A5', d: 0.32 }, { n: 'G5', d: 0.32 }, { n: 'E5', d: 0.32 }
  ];

  const freqs = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.00, B5: 987.77 };

  function playNote(freq, startTime, dur){
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.09, startTime + 0.03);
    gain.gain.linearRampToValueAtTime(0.0, startTime + dur * 0.95);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startTime);
    osc.stop(startTime + dur);
  }

  function scheduleLoop(){
    if (!musicOn || !audioCtx) return;
    let t = audioCtx.currentTime + 0.05;
    melody.forEach(note => {
      playNote(freqs[note.n], t, note.d);
      t += note.d;
    });
    const totalDur = melody.reduce((a, b) => a + b.d, 0);
    musicTimer = setTimeout(scheduleLoop, totalDur * 1000);
  }

  function start(){
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    clearTimeout(musicTimer);
    scheduleLoop();
  }

  function stop(){
    clearTimeout(musicTimer);
  }

  function toggle(){
    musicOn = !musicOn;
    if (musicOn) start(); else stop();
    return musicOn;
  }

  return { start, stop, toggle, get isOn(){ return musicOn; } };
})();
