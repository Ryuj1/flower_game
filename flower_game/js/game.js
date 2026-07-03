/* =====================================================================
   game.js — screen flow, typewriter dialogue, character animation and
   the flower prop that travels between the characters' hands.
   Depends on: story.js (STORY array), audio.js (GameAudio)
   ===================================================================== */

(() => {
  'use strict';

  /* ---------- element refs ---------- */
  const stage         = document.getElementById('stage');
  const petalField    = document.getElementById('petal-field');
  const nameInput     = document.getElementById('name-input');
  const startBtn      = document.getElementById('start-btn');
  const muteBtn       = document.getElementById('mute-btn');
  const fader         = document.getElementById('fader');

  const gameScreen    = document.getElementById('game-screen');
  const boyWrap       = document.getElementById('boy-wrap');
  const girlWrap      = document.getElementById('girl-wrap');
  const girlBlinkLid  = document.getElementById('girl-blink');
  const flowerEl      = document.getElementById('flower-prop');
  const dialogueBox   = document.getElementById('dialogue-box');
  const speakerEl     = document.getElementById('speaker-name');
  const textEl        = document.getElementById('dialogue-text');

  const endTitle       = document.getElementById('end-title');
  const endText        = document.getElementById('end-text');
  const replayBtn      = document.getElementById('replay-btn');

  let playerName = 'friend';

  /* =========================================================
     Petals falling on the start screen
     ========================================================= */
  function spawnPetals(count = 14){
    const chars = ['🌸', '🌷', '💮', '🌺'];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++){
      const p = document.createElement('div');
      p.className = 'petal';
      p.textContent = chars[Math.floor(Math.random() * chars.length)];
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = (6 + Math.random() * 6) + 's';
      p.style.animationDelay = (Math.random() * 6) + 's';
      frag.appendChild(p);
    }
    petalField.appendChild(frag);
  }
  spawnPetals();

  /* =========================================================
     Natural eye-blink for Loraine
     Random interval keeps it feeling alive rather than robotic.
     ========================================================= */
  function scheduleBlink(){
    const delay = 2600 + Math.random() * 3200; // 2.6s – 5.8s
    setTimeout(() => {
      girlBlinkLid.classList.remove('blinking');
      // restart animation reliably
      void girlBlinkLid.offsetWidth;
      girlBlinkLid.classList.add('blinking');
      scheduleBlink();
    }, delay);
  }
  scheduleBlink();

  /* =========================================================
     Screen flow helpers
     ========================================================= */
  function showScreen(id){
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  }

  function fadeTo(id, afterFadeIn){
    fader.classList.add('on');
    setTimeout(() => {
      showScreen(id);
      setTimeout(() => fader.classList.remove('on'), 100);
      if (afterFadeIn) setTimeout(afterFadeIn, 700);
    }, 700);
  }

  /* =========================================================
     Start button
     ========================================================= */
  nameInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') startBtn.click();
  });

  startBtn.addEventListener('click', () => {
    const val = nameInput.value.trim();
    if (val) playerName = val;
    GameAudio.start();
    fadeTo('game-screen', runStory);
  });

  muteBtn.addEventListener('click', () => {
    const on = GameAudio.toggle();
    muteBtn.textContent = on ? '🔊' : '🔇';
  });

  /* =========================================================
     Typewriter effect
     ========================================================= */
  let typing = false;
  let typeTimer = null;

  function typeText(str, cb){
    typing = true;
    textEl.textContent = '';
    let i = 0;
    clearInterval(typeTimer);
    typeTimer = setInterval(() => {
      textEl.textContent += str[i];
      i++;
      if (i >= str.length){
        clearInterval(typeTimer);
        typing = false;
        if (cb) cb();
      }
    }, 22);
  }

  /* =========================================================
     Hearts particle burst
     ========================================================= */
  function spawnHearts(){
    for (let i = 0; i < 6; i++){
      const h = document.createElement('div');
      h.className = 'heart';
      h.textContent = '💗';
      h.style.left = (30 + Math.random() * 40) + '%';
      h.style.bottom = '40%';
      h.style.animationDelay = (i * 0.15) + 's';
      gameScreen.appendChild(h);
      setTimeout(() => h.remove(), 2600 + i * 150);
    }
  }

  /* =========================================================
     Flower prop — positioned near whichever character's hand
     is relevant to the current beat of the story. The offsets
     below are tuned to the hand position in each sprite's art.
     ========================================================= */
  function placeFlowerAt(target){
    const wrap  = target === 'boy' ? boyWrap : girlWrap;
    const stageRect = gameScreen.getBoundingClientRect();
    const rect  = wrap.getBoundingClientRect();

    // Fractional hand position within each sprite's own box.
    const handOffset = target === 'boy'
      ? { x: 0.62, y: 0.56 }   // Androe's lowered right hand
      : { x: 0.47, y: 0.35 };  // Loraine's clasped hands

    const x = rect.left - stageRect.left + rect.width  * handOffset.x;
    const y = rect.top  - stageRect.top  + rect.height * handOffset.y;

    flowerEl.style.left = x + 'px';
    flowerEl.style.top  = y + 'px';
  }

  // Re-place the flower on resize/orientation change so it always
  // tracks the hand position responsively.
  let currentFlowerTarget = null;
  function reflowFlower(){
    if (currentFlowerTarget) placeFlowerAt(currentFlowerTarget);
  }
  window.addEventListener('resize', reflowFlower);
  window.addEventListener('orientationchange', reflowFlower);

  /* =========================================================
     Story actions (referenced from story.js "action" field)
     ========================================================= */
  function runAction(action){
    if (action === 'girlEnter'){
      girlWrap.classList.add('enter');
    }
    if (action === 'showFlower'){
      currentFlowerTarget = 'boy';
      placeFlowerAt('boy');
      flowerEl.classList.add('show');
    }
    if (action === 'giveFlower'){
      currentFlowerTarget = 'girl';
      placeFlowerAt('girl');
    }
    if (action === 'hearts'){
      spawnHearts();
    }
  }

  /* =========================================================
     Story runner
     ========================================================= */
  let step = -1;

  function nextStep(){
    if (typing){
      clearInterval(typeTimer);
      textEl.textContent = STORY[step].text;
      typing = false;
      return;
    }
    step++;
    if (step >= STORY.length){
      endStory();
      return;
    }
    const line = STORY[step];
    dialogueBox.classList.add('show');
    speakerEl.textContent = line.speaker;
    speakerEl.className = line.name ? 'name-' + line.name : '';
    if (line.action) runAction(line.action);
    typeText(line.text);
  }

  function runStory(){
    step = -1;
    dialogueBox.classList.remove('show');
    girlWrap.classList.remove('enter');
    flowerEl.classList.remove('show');
    currentFlowerTarget = null;
    setTimeout(() => {
      dialogueBox.classList.add('show');
      nextStep();
    }, 400);
  }

  dialogueBox.addEventListener('click', nextStep);
  dialogueBox.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') nextStep();
  });

  function endStory(){
    dialogueBox.classList.remove('show');
    endTitle.textContent = 'The End';
    endText.textContent =
      'Thank you for watching, ' + playerName + '. A little story of Androe and Loraine, made with love.';
    fadeTo('end-screen');
  }

  replayBtn.addEventListener('click', () => {
    fadeTo('game-screen', runStory);
  });

})();
