/* =====================================================================
   story.js — the dialogue script for "A Flower For You".
   Kept separate from game logic so the story can be edited without
   touching any rendering/animation code.

   Each line supports:
     speaker : display name shown in the dialogue box ('' = narration)
     name    : css class suffix used to colour the speaker name
     text    : the line itself
     action  : an optional stage direction, handled in game.js
   ===================================================================== */

const STORY = [
  {
    speaker: '',
    text: "A quiet path near the old fence, just after sunset...",
    action: 'girlEnter'
  },
  {
    speaker: 'Loraine', name: 'loraine',
    text: "Androe? What are you doing all the way out here by yourself?"
  },
  {
    speaker: 'Androe', name: 'androe',
    text: "Waiting for you, actually. I had a feeling you'd walk this way."
  },
  {
    speaker: 'Loraine', name: 'loraine',
    text: "Oh? And why would you be waiting for me?"
  },
  {
    speaker: 'Androe', name: 'androe',
    text: "Because I wanted today to be a little bit special. Close your eyes for a second."
  },
  {
    speaker: 'Loraine', name: 'loraine',
    text: "...Okay, they're closed. This better be good, Androe."
  },
  {
    speaker: '',
    text: "Androe reaches behind him and pulls out a small, hand-picked flower.",
    action: 'showFlower'
  },
  {
    speaker: 'Androe', name: 'androe',
    text: "\u201cFlowers for you, my beautiful Loraine,\u201d said Androe.",
    action: 'giveFlower'
  },
  {
    speaker: 'Loraine', name: 'loraine',
    text: "...Androe. It's beautiful. Nobody's ever done something like this for me before.",
    action: 'hearts'
  },
  {
    speaker: 'Androe', name: 'androe',
    text: "Every day with you feels worth celebrating. I just wanted you to know that."
  },
  {
    speaker: 'Loraine', name: 'loraine',
    text: "Thank you. Truly. This is a moment I'll keep with me for a long, long time.",
    action: 'hearts'
  }
];
