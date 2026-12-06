# Running a playtest

Automated tests show the game works. Only people can show whether it's fun, clear and the right difficulty.
Aim for **3–5 players** who haven't seen the game, one at a time, about 30 minutes each.

## Setup
- Use the GitHub Pages link on the device they normally play on (a phone if possible).
- Start a new game. Clear the save, or use a private/incognito tab.
- Sit beside or behind them. Have this sheet and a pen, or record the screen if they agree.

## What you say
"I'm testing the game, not you. Play Chapter I as you normally would. Please think out loud: say what you're
looking at, what you expect, and when something surprises or confuses you. I can't help while you play."

**Then don't help.** If they're stuck for more than two minutes, note it, then give the smallest hint you can.

## What to note (with the time)
- Where they **hesitate**, or tap something that isn't a button.
- Where they say "what?", "huh" or "oh!", and what caused it.
- In each battle: did they **read the enemy's plan**? Did they use the fight's trick (Cover, cracking the shell,
  saving the horse, kicking the sluice), or only Attack? Did they lose, and did the retry go better?
- Did they **skim or skip** the dialogue? Where?
- Did they understand the ⚒›⚔›❦ affinity key and the "skill ⟳2" cooldown without explanation?
- Anything that looked broken: text cut off, buttons hidden, sprites overlapping.

## Questions afterwards
1. What was the game about? Who are the characters?
2. Which fight did you like most, and which least? Why?
3. Was anything confusing or annoying?
4. Was it too easy, too hard or about right?
5. Would you play Chapter II? Why or why not?

## Afterwards
Write each problem as one line with the count of players who hit it ("3/5 didn't notice the sluice lever").
Fix the problems more than one player hit first. Compare the battle notes with `tests/sim.js`: if players win a
set-piece fight without using its trick, that fight needs a design change, not more HP.
