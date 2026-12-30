# Shattered Worlds

A side-view 2D pixel open-world action RPG, built from the Shattered Worlds GDD.
Two heroes wake with no memories in a post-nuclear cyberpunk Earth stacked in three layers
(Aurelia in the sky, the Surface, Deepline underground) and fight to get their powers and their way home back.

This is the **first playable build: Act 1 for both heroes** (the GDD's vertical slice, plus the second hero).

## Play

**Play in the browser: https://ruibinray.github.io/ShatteredWorld/** (GitHub Pages, deployed from `main`).

Or open `index.html` in a browser. No install, no build step.

(Optional local server: `powershell -ExecutionPolicy Bypass -File tools/serve.ps1`, then http://localhost:8765)

## Controls (Bleach-vs-Naruto style)

| Key | Action |
|---|---|
| A / D | Move |
| K | Jump (hold for height; again in mid-air once unlocked). S + K drops through ledges |
| J | Attack: 4-hit combo. W + J launcher (then K to follow), S + J sweep |
| L | Dash (brief invulnerability, works in mid-air). L while launched = air recovery |
| S + L / W + L | Slipstep: intangible blink through a foe / upward. 60 energy. Works while being hit |
| S (hold) | Guard (blocks 80%, drains energy). Guard at the last moment = perfect guard |
| J + K (hold) | Charge energy |
| U | Skill, 25 energy. W + U aimed up, S + U alternate skill. Cancels out of a combo |
| I | Special, 50 energy. **S + I: each hero's big skill, 100 energy.** W + I ultimate (full bar, or one bar while awakened) |
| O | Awakening when the bar is full, otherwise call your assist (20 s cooldown). **S + O: the 10-second power mode** (it used to be on S + I). **W + O: each hero's signature skill, 75 energy** |
| Q / E / M / Esc | Heal item / interact / world map / menu |
| F9, F8, F7 | Debug: unlock every ability / warp to next zone / heal |

Gamepad: X attack, A jump, RB dash, Y skill, B special, RT awaken, LT guard, LB charge, Up interact.

Skills have cooldowns (U under a second, S + U and I a few seconds, S + I seven seconds); the four slots are shown under the health bar.

## Touch controls (`js/touch.js`)

On a phone or tablet the game shows a floating joystick (put a thumb down anywhere on the left half and drag) and action
buttons on the right. Each button carries the keyboard letter that the game's hints use (J attack, K jump, L dash, U skill,
I special, O awaken, J+K charge, E talk, Q item, M map, Esc menu) with the action's name in the current language. Down on
the joystick guards, up aims and climbs, exactly like S and W. Menus work with the joystick plus J (choose) and K (back).
The game fills the screen, the page cannot scroll or zoom, the first tap tries to go full screen, and a note asks to turn
the phone sideways while it is upright. Settings > Touch controls: Auto (on touchscreens), On, Off.
Not on touch: Player vs Player (two players need a keyboard) and typing the unlock code.

- **Full screen** (Settings): switches full screen on or off right away, on phones and on desktop (on an iPhone it says
  to use Share > Add to Home Screen instead). **Unlock code on a phone:** while a code box is open (hero select, Versus
  pick), the touch controls show a number pad (0-9, delete, Esc) in place of the action buttons.
- **Full screen on rotate** (Settings, on by default): on a phone or tablet, turning it sideways makes the game full screen
  (if the browser wants a touch first, the next tap does it) and turning it upright again returns to normal. iPhone Safari
  has no full screen for web pages: there, Share > Add to Home Screen opens the game full screen from its icon
  (`manifest.webmanifest` and the Apple meta tags in `index.html`), and a one-time tip says so.
- **Home Screen icon** (`assets/icons/`): Kael and Nyra facing off across the crack, drawn from the game's own sprites
  (64 px, scaled up without smoothing): 180 px for iPhone, 192 and 512 px for Android and the manifest.

## The guide arrow (`js/story/guide-arrow.js`)

Every mission of the story has a gold arrow that points at what to do next, with the key to press and a few words: the wall to
climb, the lever to hold, the one to hit. When the target is off the screen the arrow waits at the edge and says how far it is.
Danger is called over Kael's own head ("S Hold: block it", "D Move!", "K Jump!"), and a block only while there is still time to
raise the guard. Film scenes that wait for a key, the kite flight and the fights played as another hero have it too. It is
always on, in all three languages, and never shows in talks, Versus, Training or the menus.

- It only looks: no fight, timing or number changes.
- `SW.guide.F[kind] = (state, boss, beat) => target` holds one entry for each kind of mission. A new kind without an entry
  points at the nearest enemy, or at the boss. Chinese stands beside each English line, Spanish in the table at the top.

## Settings and languages (`js/settings.js`, `js/i18n.js`, `js/lang/`)

Title screen > **Settings**: Language (English, Español, 简体中文), touch controls, sound effects volume, music volume. In the story,
Esc > SYSTEM has a Language row too. The choices are kept in the browser (`shattered-worlds-settings-v1`), not in the save.

How it works: every piece of text the game shows goes through `SW.text` / `SW.textW` / `SW.wrap`, and `js/i18n.js`
looks the English up in the chosen language's dictionary there, so no game file needs changing to be translated.
Dictionaries are `js/lang/es.js` and `js/lang/zh.js` (only the chosen one is loaded). Spanish keeps the pixel font, which
now has á é í ó ú ü ñ ¿ ¡. Chinese uses the computer's own Chinese font, and while it is on the game is drawn at screen
resolution so the characters are sharp (pixel art looks the same). Text that has no translation stays in English.

Adding text or a language:
1. `tools/i18n-extract.ps1` lists every string in `js/*.js` into `tools/i18n/strings.json`.
2. New strings go into a batch file in `tools/i18n/src`, translations into `tools/i18n/out` (format in `tools/i18n-build.ps1`),
   or single fixes into `tools/i18n/extra.json`. `tools/i18n/STYLE.md` and `tools/i18n/glossary.json` keep names and tone
   consistent.
3. `tools/i18n-build.ps1` writes `js/lang/<id>.js`.
4. `tools/i18n-check.js` (in the browser console) walks every menu and conversation and lists what is still in English.
A new language needs an entry in the list at the top of `js/i18n.js`, and glyphs in `js/core.js` if it uses letters the
pixel font lacks (otherwise it is drawn with the system font, like Chinese).

## When a file does not arrive (`index.html`, `js/art.js`, `js/settings.js`)

The page loads about 330 scripts in a fixed order, and they build on one another. A browser just skips a script that does not
arrive, so on a bad connection the game started with a part missing, or stayed black, without a word. Now:

- A lost script is asked for again on the spot, twice at most, before the next one runs.
- If that does not help, the page stops, says so ("Some game files did not arrive. Loading them again...") and loads itself again
  as soon as the file can be had: up to ten times in a row, and the browser keeps what has arrived, so that less is missing each
  time. Without internet it waits until the connection is back. The saves are not touched.
- If the file is not to be had at all, the game starts without it and shows a note with a "Try again" button.
- Pictures and the language file are asked for again in the background: `art.picture`, `art.load`, `art.list`, `art.ask`.

The code for the scripts stands in `index.html` itself, so that it cannot get lost. While it loads itself again, the address of
the page ends in `again=...` for a moment. A script that a test blocks on purpose is waited for 7 to 10 seconds;
`sessionStorage['sw-lost'] = 'go'` starts the game without it at once.

## Difficulty (`js/difficulty.js`)

Chosen on the title screen (the Difficulty line: J or A / D to change) or in Esc > SYSTEM (the last row). It belongs to the
player, not to a save, and applies at once. Medium is the game as tuned. Ordinary enemies and bosses scale separately; during a
boss fight everything that hits you counts as boss damage. The Crater duel follows it too. Versus keeps its own bot levels.

| Level | Enemies: health / damage | Bosses: health / damage | Crater duel |
|---|---|---|---|
| Easy | 70% / 60% | 75% / 65% | Easy bot, half the rival's edge |
| Medium | 100% / 100% | 100% / 100% | as tuned |
| Hard | 125% / 125% | 120% / 115% | Normal bot, 1.3x the edge |
| Nightmare | 170% / 160% | 180% / 160% | Hard bot, 1.7x the edge |

Measured with the scripted players as Kael against Tusk, the Scrap Baron and the Glowmother: on Easy nobody dies; on Medium the
masher dies against the later bosses and the careful player wins; on Hard the masher always dies and the careful player wins most
fights (about half against the Glowmother, losing closely); on Nightmare the careful player dies about half the time or more.

**The first bosses are easier at every level.** Each hero's tutorial boss has 75% of its old health and 85% of its old damage,
so boss health now climbs through the story: the tutorial bosses (255 to 540 for the first fifteen heroes) come in below the Act 1
finale (Grist 620, Brandt 580), then Act 2 (640 to 960) and Act 3 (900 to 1400). The legends' tutorial bosses stay bigger (465 to 825)
because legends hit for +50%. At Medium a button-masher now usually beats a first boss; a careful player loses 8 to 52%.

**Later bosses are tuned for the level players really arrive at.** Working the XP through the story (every mission, every enemy
killed once, no secrets) gives these arrival levels on both roads; the first tuning had assumed the lower ones in brackets, and gave
the test players no stat points:

| Boss | Real arrival (first tuned at) | Health / damage now |
|---|---|---|
| Grist / Brandt (Act 1 end) | 5 / 4 (5 / 4) | 620 / 580, unchanged |
| Scrap Baron | 8-9 (7) | 989 / 16, flasks 8 (was 18, flasks 16: the careful player died in 30-43% of fights as Brakk and Nyra; now 10-13%) |
| Glowmother | 10 (9) | 1056 / 18 |
| Anvil | 14 (12) | 1080 / 15 (was 20: the careful player lost 81-85% as Kael and Nyra; now 46-63%, no deaths) |
| Lord Castellan Vane | 17 (13) | 1250 / 21 |
| Prefect Quist | 19 (14) | 1260 / 15 |
| Dr. Morrow | 20-21 (15) | 1320 / 16 |
| Dr. Kessen's mech | 22 (15) | 1400 / 22 |
| The Director, 3 phases | 23 (16) | 1485 + 1815 + 2175 / 24, 24, 25 (was 1350 + 1650 + 1500 / 24, 24, 22; see "The final fight") |

Re-measured at those levels with half the stat points in Power: the button-masher dies or ends near death against every one of
them, and the careful player wins losing about 20 to 55% (the Glowmother sometimes beats a careful Kael). The multipliers are in
`LATE` in `js/difficulty.js` and apply at every difficulty level. Arrival levels are lower for a player who skips fights and higher for
one who finds secrets or farms.

## Cyber mods (`js/mods.js`)

Esc > **MODS** (the seventh tab). Three mod slots, four once A3-1 is done. Mods are **crafted at any save point** (it is the
bench) and equipped or removed anywhere. They work in the story only, not in Versus.

Materials drop from foes: **scrap** from everything (1-2), **chips** from drones, gunners and shielded troops (40%) and from
anyone else (12%), **gel** from beasts and husks (40%), and from every boss 8 scrap, 2 chips, 2 gel and a **core**. A playthrough
gives roughly 200+ scrap, 40 chips, 25 gel and a dozen cores: enough for six to ten of the eighteen mods, so you choose.

| Mod | Effect | Recipe |
|---|---|---|
| Servo Fists | combo damage +10% | 18 scrap, 2 chips |
| Capacitor | skills and specials cost 15% less energy | 20 scrap, 3 chips |
| Flux Cell | energy regen and energy from hits +25% | 16 scrap, 2 chips, 1 gel |
| Ablative Plating | 10% less damage taken, 8% slower run | 24 scrap, 1 chip |
| Overclock | dash 15% faster and further, max HP -10% | 16 scrap, 2 chips |
| Reflex Chip | perfect-guard window 6 to 10 frames | 14 scrap, 3 chips |
| Static Skin | a foe hitting you up close takes 40% back | 18 scrap, 2 chips, 1 gel |
| Leech Coil | heal 1.5% of damage dealt | 16 scrap, 3 gel |
| Hearth Reactor | awakening heals 15% max HP | 14 scrap, 2 gel |
| Field Mender | healing items heal 65% instead of 40% | 12 scrap, 3 gel |
| Adrenal Pump | +25% damage below 30% HP | 14 scrap, 2 gel |
| Rad Filter | radiation builds half as fast; spikes and falls cost half the HP (free with the Act 2 caravan filter) | 10 scrap, 1 gel |
| Scrap Magnet | +30% creds and +1 scrap from foes | 10 scrap |
| Bounty Tag | +25% XP from foes | 12 scrap, 1 chip, 1 gel |
| Surge Core | awakening bar fills 30% faster | 20 scrap, 1 core |
| Prism Lens | specials, big skills and ultimates +15% | 24 scrap, 2 chips, 1 core |
| Ghost Step | dash cooldown -30%, longer dodge window | 20 scrap, 2 gel, 1 core |
| Second Wind | once per area (and per rest), a killing blow leaves 1 HP | 30 scrap, 2 cores |

Balance, measured with `ST.bench` (Baron and Glowmother, Kael and Nyra, 6 fights each) with Servo Fists, Ablative Plating and
Leech Coil equipped: the careful player's average loss went from about 45% to 27%, and the masher's deaths from 18 to 11 of 24.
Leech Coil was 5% at first; that erased nearly all boss damage, so it is 1.5%. To measure a loadout, set `mods.slots` in the
state `G.fresh` returns before running `ST.bench`. Recipes cost less scrap with Caravan standing (see below).

## Heat and factions (`js/heat.js`)

**Heat** (design document: "fighting in public raises Heat 1-5 stars; at 3 or more, elite patrols hunt you; hide in vents or
leave the zone to cool down"). It runs from the start of the assault on Aurelia (A3-2 done) until the ending, in the
**Skyport, the Noble Ring and the Spire**, and shows as stars on the HUD.
- A foe killed there adds 8 (3 for a patrol). The story's own fights add nothing: a playtest run had slower heroes
  reach 3 stars between the uprising's fights, with patrols and a Hunter mid-mission. Every 20 is a star, up to 5.
- It cools on its own after 8 calm seconds (no hits, no kills, no patrol within 220 px): about one star per 11 seconds.
  Changing area takes two stars off. A **maintenance vent** (two or three per area) hides you for 2.5 s and takes two stars
  off, but not while a foe is close; patrols farther away lose your trail.
- **3 stars:** elite patrols walk in from the edge of the screen (black-and-gold Halcyon Elites, Elite Enforcers, Hunter
  Drones), up to stars - 1 alive at once. They drop a chip half the time. **5 stars:** one **Halcyon Hunter**, a gold
  mini-boss (560 HP, never staggered). Beating it clears all Heat and drops a core, 2 chips and 6 scrap.
- Patrols never come during a story fight, a boss or the lift ride, and the story's fights raise no Heat, so the story is
  not hijacked: Brakk's Noble Ring and Spire missions now finish at 0 Heat. After the Noble Ring and the Spire are won, a few Halcyon stragglers still walk them.

**Factions.** Esc > **FACTIONS** (the eighth tab). Standing runs from 0 to 100: Stranger, Known (15), Friend (40),
Trusted (70), Honoured (100). Halcyon is always hostile; its row shows your Heat.

| | Deepline Syndicates | Scrapton Free Caravans |
|---|---|---|
| From the story | 10 for the first Pit Arena win, 30 for Rally the Deep (A3-2) | 10 each for A2-2, A2-3, A3-1 and A3-3 |
| Also from | jobs (+12), Pit sparring wins (+3), beating a Hunter (+6) | jobs (+12) |
| Jobs board | the old notice board in the Neon Market | a new board in Scrapton, east of the bounty board |
| Always | Neon Market prices -1% per 5 standing (to -20%) | crafting scrap -1% per 5 standing (to -20%) |
| 40 | safe houses: resting at a save point in Aurelia clears Heat | jobs pay 50% more creds |
| 70 | smugglers: changing area clears all Heat | salvage rights: +1 scrap from every foe |
| 100 | jobs also pay a core | jobs also pay a core |

**Jobs**: one per faction at a time, taken and paid at that faction's board. Each one is "defeat N of a kind of foe" in an
area you have reached, and pays 60 creds, 6 scrap and 2 chips or gel, plus 12 standing. Caravan jobs: Crawler Cull, Bandit
Sweep, Raider Remnants, Glow Hunt, Lay the Husks to Rest. Syndicate jobs: Rat Catcher, Feral Pack, Sump Rivals, Pit Night
(win a sparring night) and Halcyon Bounty (Act 3). The board offers them in turn.

**Balance**, measured with the two scripted players at level 17-19 (Kael and Nyra, 3 fights each): a 4-star patrol costs the
careful player 13% and the masher 42% of their health; the Hunter costs both about 42%, with no deaths. The Elite Enforcer
was 190 HP / 19 damage at first and cost the masher 70% alone; it is 160 / 17. The Elite trooper blocks every fourth hit and
commits to its swings, because a plain trooper is stun-locked and does no damage.

## Side quests (`js/sidequests.js`)

> **Removed (2026-11-17)** with the first story mode: `js/sidequests.js` and the Esc > QUESTS tab are gone.

The first four of the design document's ten side quests, given to the game's own cast (the document's versions use
characters from other series). Esc > **QUESTS** (the ninth tab) lists them; a **!** over someone means a quest to take,
**?** one to hand in.

| Quest | From | Opens | Task | Reward |
|---|---|---|---|---|
| Bun Run | Mags, Deepline Slums | after Act 1 | 5 hot buns to the Slum Kid, the Cartographer, Madame Quill, the Bookie (Pit) and Tamsin (Old Metro) in 100 s | max HP +20 for good, 50 creds |
| Arena Ladder | the Bookie, Pit Arena | first sparring win | 10 tiers, one fight each, healed first; tier 10 is Anvil (after the Grand Melee) | 40 creds x tier (a quarter on rematches), Syndicate +2, titles at 3 / 6 / 10, a core at 10 |
| Dry Wells | Wenna, east end of the Ash Dunes | after the Scrap Baron | fix 3 pumps (3 scrap each); each brings raiders (a Husk at night) | 250 creds, 2 gel, Caravan +10 |
| Odile's Patients | Odile, Scrapton | with the Glowwild filter | 6 glowcaps in the Glowwild (brighter at night) | healing items heal 15% more of max HP, 100 creds |

**Measured:**
- **Bun Run:** a clean run of the route takes the route bot about 55 s (24 s across the Slums, 10 s through the Market to the Pit, 5.5 s on to the Metro, 2 s to Tamsin, plus stops and screen changes), so the timer is 100 s.
- **Arena Ladder:** at each tier's recommended level, tiers 1-3 cost the test players 0-5%, tiers 4-9 about 15-50%, and tier 10 (Anvil) kills the masher and costs the careful player about 57%. Two Sump Gangers in one tier cost 70-80% (they shoot), so no tier has more than one.
- **Dry Wells:** each ambush costs 0-12% at level 9, with a street thug joining from the second pump. A gunner as the third attacker killed the test players. Ambushers spawn on the pump's own ground level; one once landed on an unreachable ledge and the job could not finish.
- **Placement:** every pump and glowcap is at least 3 tiles from any hero's secret spot (all 25 heroes checked).
- **Translation:** all text is translated (es, zh) through `tools/i18n/extra.json`; built from whole sentences and `{0}` templates so it translates.

## The Ember Ledger: the black market (`js/ledger.js`)

The design document's fourth faction: based in the Ash Dunes, hostile until a hidden quest after A2-2, paying in
black-market gear. (The document named it after a group from another series; the Ember Ledger is original.)
- **The hidden quest.** After the Scrap Baron falls, opening his strongbox turns up a burnt ledger page: somebody kept his
  books and wants to meet "at the wreck, after dark". An ember scratched on the Baron's old wreck lets you wait until 20:00.
  At night **Sable**, the Ledger's broker, is there. Her three **Ledger Collectors** think you work for Halcyon: beat them
  and the Ledger opens (standing 15). Until then Esc > FACTIONS shows it as `? ? ?`, then as HOSTILE.
- **The market**, only at night and only at the wreck: chips and gel for 40 creds, cores for 280, and four pieces of
  **black-market gear** that are bought, never crafted, and go in the cyber-mod slots:

| Gear | Effect | Price | Standing |
|---|---|---|---|
| Ghost Tag | Heat rises 40% slower | 250 | 15 |
| Night Eyes | +15% damage at night, and the dark is lighter | 400 | 40 |
| Lead Lining | radiation builds 25% slower and drains half as much | 350 | 40 |
| Ember Heart | every non-boss kill heals 3% of max HP | 700 + 1 core | 70 |

- **Standing**: prices fall 1% per 5 standing (to -20%); +5 for each piece of gear bought; +12 per Ledger job (Cut-Throat
  Competition, Night Work, Glass Harvest, Halcyon Salvage), which Sable hands out ("Work"); at 100 their jobs pay a core.
- **Balance**: the Collectors were plain bandits at first (70 HP): three were over in 8 s for 0-4% health. With 85 HP,
  13 damage, committed swings and a block every third hit they cost the careful test player 15-32% in about 10 s at level 9.
  The first measurement (53% lost) turned out to be night Husks rising into the fight; Husks no longer rise during it.

## Day/night and radiation (`js/daynight.js`)

**Day/night** (design document: "20 real minutes per day; Husks spawn only at night"). The clock runs while you play
(dialogue, menus and cutscenes stop it), starts at 08:00 in a new story, is kept in the save, and shows on the HUD next to the health
panel (sun or moon and the time; after the Heat or RAD panel when one is up). Night is 20:00 to 05:00, with a warm dusk and dawn either side.
- Outdoors (Scrapton, the Ash Dunes, the Glowwild, the Crater, the Skylift, the Skyport and the Noble Ring) the screen darkens
  at night, and every lamp, fire, glowing object and save point lights its own pool; the hero carries a small light.
  Underground and indoor areas look the same at any hour.
- At night Husks claw out of the ground near you in the wastes: the Ash Dunes, the Glowwild, the Crater (as glass Husks),
  and Rust Flats outside the town once Act 2 has begun. One every 25 s at most, two alive at most, never during a story
  fight or a boss, never near a save point. They crumble at dawn. Husks drop gel, so night is the time to gather it.
- Not built: shops and NPCs keeping hours (every story NPC must stay reachable).

**Radiation** in the Glowwild and the Crater: a meter (RAD on the HUD) fills while you are out there. Full after 100 s
with the caravan filter mask from Act 2, 200 s with the **Rad Filter** mod. At full, health drains 2% of max per second,
down to 1 (radiation never lands the killing blow). Standing at a save point (the filter stations) clears it fast, and it
drains away in any other area. Awakening gives 10 s of immunity. The meter stands still during boss fights, so bosses keep
their measured balance. Measured: walking camp to relay in the Glowwild takes 17 s and the Crater rim to its save point
14 s; with the fights on the way a normal crossing is about 75-80 s and ends near 80% radiation. At first the meter filled
in 75 s, which made everyone sick on the way.

**Playtest pass** (real key presses in a non-saving tab): boards, vents, the shop and every pause tab work from the keys;
saves keep the clock, Heat, standing, jobs, materials and mods; Versus and the rival duel are untouched; night lighting costs
about 2 ms a frame. Fixed: respawning now clears radiation (a fall in the Glowwild at full meter drained you again on waking),
quitting to the title and continuing no longer counts as changing area (it took two Heat stars off), and YOU FELL is written
again over the night darkness.

## Voices and sound signatures (`js/voice.js`)

**Switched off.** `index.html` no longer loads `js/voice.js`: heroes have no spoken voices, awakening callouts, element
sound layers or hit grunts, on every platform. The game's own sound effects and music are unchanged. The file stays in the
repository; adding its `<script>` line back after `js/finisher.js` turns it on again. What it did:

- **English by default.** The finisher's spoken line starts in English (M during a finisher still switches English, Chinese,
  Japanese or off, and the choice is kept). Heroes also call out their awakening by name; the ultimate itself is silent.
- **A voice for every hero.** The device's English voices are shared out between the heroes (deeper-sounding voices for
  the low-voiced heroes, brighter ones for the high), and each hero has their own pitch and speed taken from their
  dialogue pitch and fighting style, so all 44 fighters sound different even with only two or three voices installed.
  The Convergence gets a robotic voice where the device has one. iPhones and iPads speak only after a tap, so the first
  tap or key press unlocks speech.
- **Sound signatures.** Each hero's swings, hits and skills carry an extra layer in their element (crackle for fire,
  chime for ice, zap for lightning, ring for blades, thump for earth, and so on), tuned to the hero; being hit gives a
  short grunt at the hero's own pitch. Matches settled at once in a Tournament stay silent.
- `SW.voice.on = false` turns it all off; `SW.voice.profileOf(id)` shows a hero's voice.

## No grinding by dying (`js/farming.js`)

Dying, or leaving an area and coming back, brings its foes back. Each area now counts its recent kills: the first 18 pay
XP and creds in full (the busiest area, the Metro, has 15 foes), each one after that pays 6% less, down to 20%, and the
count drops by one every 15 seconds. A message says so the first time it happens in an area. Bosses and the Pit Arena
always pay in full. The count lives in memory only (it is about the last few minutes, not the save).

## Fight animation (`js/anim.js`)

Draw-only polish for every hero and foe, in the story and in Versus; timing, hitboxes and damage are untouched.
- **Anticipation and follow-through:** the body draws back a pixel in an attack's wind-up and lunges two forward on the
  strike, with a slight crouch and stretch. Skills (cast, rush, wave) get the same.
- **Swing smear:** a crescent in the hero's colours, shaped by the move (side swing, uppercut for the launcher, low
  arc for the sweep, downward for air attacks), plus two fading after-images of the wind-up pose.
- **Impact:** a burst of rays in the hero's colour where a hit lands (bigger for heavy hits, launchers and big damage),
  and a recoil on whoever was hit: foes are knocked back a pixel or two and stretched by the blow.
- **Squash and stretch:** take-off, hard landings (with a puff of dust), dashes and being hit. Foes crouch into their wind-up.
- Measured: no change in frame time (about 1.1 ms a frame either way). `SW.anim.on = false` turns it all off for a comparison.

## Animation update 2 (`js/anim2.js`)

New poses and effects, again draw-only (no change to timing, hitboxes or damage):
1. **Smoother attacks:** every attack, skill and special gets two in-between poses (wind-up to strike, strike to
   recovery). Armed heroes get blade in-betweens, the rest fist ones; humanoid foes get them for their attacks too.
2. **Knockdowns:** a launched or swept fighter tumbles over in the air; a downed foe kneels and gets up instead of
   popping upright, and a thrown foe bounces with dust when it lands.
3. **Hit reactions:** heavy blows throw the body back, a hit from behind lurches it forward, light hits keep the flinch.
4. **Small touches:** a crouch after a hard landing, a side-on frame when turning round, slow breathing while standing.
5. **Victory poses:** the winner of a Versus round strikes a pose (fist raised, arms folded, blade raised or a bow),
   chosen per hero; sword fighters raise the blade.
6. **Health bars that drain:** damage leaves a white, then orange chunk that waits half a second and drains away,
   in the story HUD and both Versus bars (the Versus part is in `js/versus.js`).
7. **Deaths in their own style:** machines spark and shed parts, beasts drop in dust, Husks squash and crumble into
   motes, people fall as before.
8. **Livelier backgrounds:** banners sway, lamps pulse and now and then drop a spark, and most areas have their own
   drifting particles (ash, embers, snow, spores, sand, glints).

The new frames live on a small side sheet per fighter (`<sheet id>+`), baked in the background after the game has loaded,
fighters on screen first, so start-up is no slower; until a side sheet is ready the old frames are used. All 179 side
sheets are done within about ten seconds of loading. `SW.anim2.on = false` turns the update off.

## The throw (`js/throw.js`)

One new move for every hero, in the story and in Versus: **J + L together, on the ground, up close** (touch: the Throw
button). The hero reaches out (5 frames); if someone is there they are grabbed, held for a moment and thrown for 30
damage (times the hero's combo multiplier), knocked down. A throw goes through a guard, a shield, armour and blocking,
so it is the answer to a fighter who only guards and to Enforcers' shields. Hold back as it lands to throw behind you.
A missed grab leaves you open for 16 frames. Bosses are too heavy (TOO HEAVY), fliers cannot be grabbed, and Husks
still only feel energy. After a throw you can cancel into a skill or special, as after any combo hit.
Versus: the one who is grabbed can break free with J + L within 8 frames (BREAK). The bot throws a fighter who guards up
close, and breaks throws 15 / 35 / 60% of the time on Easy / Normal / Hard (`V.breakChance` in `js/versus.js`).
Tested: 30 damage to a thug, 30 through an Enforcer's shield where a jab does 0, back throws, a whiff, TOO HEAVY on a
boss, NO EFFECT on a Husk; in Versus, grabs, breaks and landed throws against the Easy and the Hard bot.

## Four kinds of skill, and the grabs (`js/clash.js`, `js/grab-show.js`, `js/clash-ui.js`, `js/clash-bots.js`)

Versus only; story duels keep their own numbers. Every skill is a grab, a counter (or dodge), a long-range skill or a power
skill (short range, high damage). When two skills meet, their kinds decide, whoever uses them:
- **GRAB beats COUNTER.** A grab takes hold through a guard, a perfect guard, a counter stance and a dodge, and throws in that
  hero's own way: dragged forwards, lifted and slammed, flung up, aside or behind, spat out in fire. 43 skills are grabs. Jump
  over it or be somewhere else.
- **COUNTER beats LONG RANGE.** The shot goes back to whoever fired it.
- **LONG RANGE beats POWER.** A shot that lands during the wind-up breaks the power skill off.
- **POWER beats GRAB.** Too heavy to hold: the grabber is thrown off.

Both Itsukis and the Convergence stand above it and neither win nor lose by it. What Rue copies is of the kind it copies.
The signs under the health bars show each skill's kind, and hero select, the pause menu, the move list and Training show the
ring. Bots answer a skill with the kind that beats it, grab whoever sits in a guard, and use all five skills at every level.
Tested: Nightmare against Nightmare, every hero against every other from both sides (4,032 rounds): everybody wins between 40%
and 61%, with small damage and health factors (`TUNE` in `js/clash.js`; Itsuki has none). `SW.clash.on = false` turns it off.

## Online rooms (`js/online.js`, `js/vendor/peerjs.min.js`)

Title > **Online**. One player picks HOST A ROOM and gets a 6-digit room number, with a 4-digit passcode if they want
one; a friend picks JOIN A ROOM and types the number (and the passcode). They then play Versus, Player vs Player (1 vs 1
or 3 vs 3): the host is Player 1 and runs the game, the guest is Player 2.
- The two browsers connect directly (WebRTC, through PeerJS 1.5.4, MIT, vendored). The host's picture and sound are
  streamed to the guest like a video call and the guest's buttons are sent back, so the game runs only once and cannot
  fall out of step. The guest plays with the normal controls (WASD, J K L U I O, or the touch buttons) and picks their
  own hero; menus stay with the host.
- The room number is looked up through PeerJS's public matching server; no game data goes through it. The passcode is
  checked by the host's browser, and five wrong tries lock the room for a minute.
- If the guest leaves during a match, or their connection goes silent for 6 seconds, a bot plays Player 2 to the end of
  it (in 3 vs 3, each of their fighters); a guest who rejoins in time takes their fighter back. The guest is told when
  the host's game tab is in the background (the game pauses) or the picture stalls, and whether the host closed the room
  or the connection was lost.
- The picture: the entrance splash, an ultimate's cut-in and a finisher change the whole screen at once, and on a real
  connection those big frames used to arrive dropped or frozen. The host now asks for a higher bitrate from the start
  (with a floor), marks the video as motion and keeps the frames coming (a moment's softer picture rather than skipped
  frames). The guest's room label shows how the picture arrives (frames a second; "slow" under 15 or after a freeze).
  The guest's own title menu can no longer draw over the host's picture.
- Limits: one guest per room; the guest sees the game a moment late (video delay); the picture is the game's 480 x 270
  as video, so a little softer than the host's; some strict networks block direct connections, and then joining fails
  with a message; the host must keep the game's tab in front (a hidden tab pauses the game; the guest is told).
- While a guest is in the room, Versus stays on Player vs Player, and on the guest's turn of the hero select only the
  guest's buttons move their cursor. A hero still locked on the host's game is refused there (the unlock-code box would
  ask the host's keyboard, not the guest).
- Tested with two tabs on one computer: opening a room with and without a passcode, a wrong room number, a wrong
  passcode, a third player turned away from a full room, the guest picking their own hero (1 vs 1) and team (3 vs 3),
  moving, attacking and jumping as Player 2 (inputs arrive within a frame or two), picture and sound reaching the guest
  (about 40 ms of video buffer), the guest leaving and rejoining, and the host closing the room. Also checked on the
  published site over HTTPS. Not yet tested between two different networks or on phones.

## Nightmare bots (`js/hardcore.js`, `js/hardcore-data.js`)

Versus bots have a fourth level: Easy, Normal, Hard, **Nightmare** (built under the name Hardcore, which the files and
tools keep). A Nightmare bot gets no extra damage, health or speed; it presses buttons like anyone else, with perfect
reading and timing:

- **Perfect guard, every time.** It knows when the next hit will land (a swing's first active frame, a shot's flight
  time, every frame each hero's other moves and ultimate hit on, where a void column or a geyser will erupt, where a
  bomb or comet dropping from above will burst) and raises its guard 0-4 frames before, so its blocks are perfect
  blocks and the attacker is stunned. Against summons that keep biting it pulses the guard so every block stays
  perfect, but never lets go in the last frames before an explosive lands. Throws are always broken; unblockables are
  jumped; armed mines are jumped over; it backs off a ring of orbiting blades (Ferra's Scrap Halo) until it ends.
- **Punish and counter.** A stunned or hit opponent eats the strongest combo route its hero has for the energy and
  cooldowns it has right now (waiting for a target juggled too high to come down). It counter-hits slow grabs and
  unblockables, braces with Oathkeeper (Aldric) a few frames before a hit so the counter fires, punishes whiffed
  moves, throws an opponent sitting in guard, stays out of a ready power-up burst and keeps its own ultimate for a
  stunned target.
- **Stages.** On the platform stages it jumps up or drops through to punish, and steps off cracking glass. It ignores
  the Platform Zero train on purpose: the train does 14 damage, and climbing away from it lost more rounds.
- **Trained.** `tools/hardcore-train.js` learns when every move lands (Hard vs Hard rounds on every stage), searches
  combo routes for every hero against a stunned dummy (beam search; a route must hold from 16, 22 and 30 px away), and
  tunes each hero's style (spacing, pokes, charging, slipping, throws) in tournaments. Every match runs at normal game
  speed: one game frame per tick. `HT.fluency(hero)` scores how well a hero's combos hold (J chain, skills that link
  off J J J, air hits after the launcher, no-energy damage). Results: the Gauntlet (every Nightmare hero against all 63 others on Hard, on
  random stages) 4,025 of 4,032 rounds won, with 90% health left on average; the Legends Cup (every hero against the ten
  legends on Hard) 627 of 630; Nightmare against Nightmare: both guard perfectly, so most rounds
  go to the clock and are decided on health; firing the ultimate as pressure decides 30% of them (16% without).
  New heroes: `HT.trainNew()` trains every hero the data does not cover yet, so a fighter added later joins in. The
  boss fight against the Convergence on Nightmare gives the boss 1.6x health and 1.35x damage.
- **Tournaments.** The tournament menu has a Bot levels row: Same (all at the Bots level), Mixed (a random level each),
  Rising (Easy in the first round up to Legend in the final) or Set each (A / D and W / S on the bracket set the two
  bots' levels for the next match).
- **Saved tournaments.** A tournament in progress is saved to localStorage (`shattered-worlds-tournament-v1`, apart from
  the profile and the story slot) at the draw and after every finished match: the bracket, every result so far, the bot
  levels, your hero and the menu settings it was started with. While a save exists the Versus menu shows "Continue
  tournament" above the Mode row (W from Mode, or S from the last row); J brings back the bracket with your next match.
  Esc on the bracket leaves the tournament and keeps the save; a match left halfway (Esc > quit, or the page closed) is not
  counted: it is fought again from its start.
  Starting a new tournament while one is saved asks first. The save is cleared when the tournament ends or your hero is
  knocked out. The code is in `js/tour-save.js` (it only wraps `V.update` and `V.draw`).
- **Recommended combos.** Versus Training shows three for the hero you play: the strongest with no energy, the
  strongest for one bar or less, and the strongest of all, with their damage.
- **Watch it.** `tools/hardcore-watch.js` plays Nightmare against Hard live at 1x, with what the bot reads and decides
  drawn over the fight; `HW.recordAll()` plays every hero in turn on random stages and saves what it sees
  (recordings/hardcore-live.json and a per-hero report); `HW.lab()` plays every hero's trained combos on a dummy.

## Legend bots (`js/legend.js`, `js/legend-data.js`)

The fifth level, above Nightmare. A Legend bot has no extra damage, health or speed either, and never presses a key a player
could not press; it knows more:

- **It attacks first.** It opens a round with an attack (a skill that reaches from where it stands) or, about one time in seven, with
  a dash, and never with a block.
- **It dodges.** Every skill of every hero is known by the frames on which it lands and how far it reaches. Legend picks an answer
  for each one: dash through it (L), dash back, slip behind it (S+L), jump, step out of reach, hit first, use its own counter
  skill, or block. It dodges about three times for every block.
- **It knows the ring** (grab beats counter beats long range beats power beats grab, `js/clash.js`). It sees which skill the other one
  has started and throws the kind that beats it if one gets there in time.
- **It punishes.** Caught in recovery or stunned, the other fighter takes the combo that has paid best in real fights for that hero
  and that much time. It throws, or uses a grab skill, on anyone who sits behind a guard, and powers up as soon as it can.
- **It uses its ultimate the moment it is ready.** In Versus an ultimate that has started cannot be blocked or dodged, from any
  distance, so whoever is ready first should go first.
- **It does not wait forever.** The longer the other fighter only stands, blocks, charges or runs, the sooner it goes in.
- **It learned from fights.** `js/legend-data.js` is made by training rounds against Nightmare bots, not by hand: when each skill lands,
  what each answer was worth against each move, which plan pays at each distance, which combo to use. It practised against Nightmare
  both as bots meet it and at the full strength a player meets. An ultimate takes four squares, so eleven heroes who win by theirs
  count energy for more than the others do and save up for it (`rich` in `tools/legend/mkdata.mjs`). The tools are in
  `tools/legend/`: `node server.mjs <game folder>` opens seven hidden browsers, `iterate.mjs` trains and rebuilds the tables,
  `full.mjs` plays every hero against the whole roster, `levels.mjs` against every bot level, `behave.mjs` counts first moves,
  dodges and blocks, `skills.mjs` counts skills by kind and combos, `script.mjs` plays against human habits (standing still,
  holding guard, mashing, keeping away).

Tested with four squares for an ultimate: each of the 64 older heroes at Legend against every other one at Nightmare, from both
sides (8,064 rounds): Legend wins 95.0% on average, and no hero wins less than 78% (Itsuki). Nightmare fights a Legend the way it
fights another Nightmare bot, a little softer than it fights a player (`HC.MIR` in `js/hardcore.js`); Legend itself is never
softened. With that softening switched off for a test (another 8,064 rounds), Legend wins 89.2% on average and all 64 heroes win
70% or more; the lowest are Corvin and Lin with 72% and 74%.
Against the Convergence boss, Legend counts as Nightmare.

## Combos after the air string (`js/combo-landing.js`)

In Versus, J J J W+J > K > J J J now carries on when the hero lands: the third air hit still spikes the target down,
but pushes it only 0.6 sideways instead of 2.6, so it lands within reach of the first ground J. Before, only eleven
heroes with a long first J could follow up; now all 64 can (61-64 from 16, 22 or 30 px away). No hit does more damage:
the combo just goes on (the average best no-energy combo went from 61 to 98, measured at normal speed). The ten
weakest heroes against fifteen regulars, Hard bots both sides: 41% of rounds before, 43% after.

## Heavier J chains and skills (`js/combo-tune.js`)

In Versus only, for the heroes whose combos hit lightest. Normal attacks (J chain, launcher, sweep, air hits) hit
harder: Fenn x1.65, Corvin x1.7, Rook, Convergence x1.45, Garo x1.35, Maren x1.3, Pell, Sable x1.25, Mika x1.25,
Hex, Lin, Brann, Ume, Isolde, Thorne x1.2, Isa, Hart, Kova, Kestra, Ivo x1.15, Apis, Vesper, Kiri, Lux x1.1. Skill hits
(energy moves, not ultimates) hit harder for skills that connected after J J J but added little: Pell, Garo x1.6, Mika
x1.5, Corvin, Hex, Fenn, Brann, Ume x1.4, Rook, Lin, Thorne, Isolde, Kova, Hart, Isa, Opal x1.3, Kestra x1.25,
Maren x1.2. Combo strength of the 20 weakest (no-energy combo, best for one bar, J J J J, against the roster middle =
100) went up from 66-90 to 80-105 (Sable 85 to 105, Ume 88 to 103, Lin 80 to 97, Garo 66 to 80, Corvin 68 to 81).
Checked against the fifteen regular heroes with Hard bots on both sides, same matchups before and after: the group
went from 43% to 44% of rounds won, and every hero stayed between 25% and 57%. `SW.comboTune.on = false` turns it off.
## Ultimates that move (`js/ult-motion.js`)

Draw-only (no timing, hitbox or damage change). During an ultimate a hero used to hold one pose, "cheer", for 50-80
frames. Now it gathers (charge), winds up (cast), strikes in rhythm (special, a4, launcher, a3, each with an
anticipation, hit and follow-through frame and a small lunge) and ends on its own victory pose (js/herostyle.js).
An ultimate that holds one strike frame of its own (Noct's and the Convergence's slash, Tessa's storm) strikes in rhythm instead. Itsuki is left as he was. `SW.ultMotion.on = false` turns it off.

## Skill casts that move (`js/cast-motion.js`)

Draw-only. Each skill slot has its own pose family (U cast > special, S + U special > a3, I a4 > launcher, S + I
launcher > a4; the slot is read from the cooldown it starts), each cast plays anticipation, release with a small lunge
and follow-through, a long cast keeps moving instead of holding one frame, and a pose a skill sets itself (p.pose) is
kept but alternates between its hit and follow-through frames when held long. Measured on all heroes but Itsuki (each
skill and ultimate, every frame drawn): moves held on one pose 30+ frames went from 46 to 7 (with js/ult-motion.js),
and skill pairs drawn with exactly the same poses from 79 to 7. `SW.castMotion.on = false` turns it off.

## Every fighter in a stance of their own (`js/clan-poses.js`)

Draw-only. The Hidden Clans had their own colours and heads but moved exactly like Kael (one shared skeleton pose set).
Each clan fighter's frames are now baked from poses bent to their fighting style (the swing js/herostyle.js gives them):
palm (open-handed strikes from a low stance), claw (hunched, raking), fan (wound up high, flung through), wave (the
lash), stomp (wide and low, stamping kicks), spiral (body twisting, high kicks), cross (both arms together), pulse (both
palms out), arc (big cutting swings) and thrust (a lunge), with a small difference of its own for every fighter, idle
stances included; launchers, sweeps and air hits keep their direction. anim2.js's in-between frames are baked from the
same poses. The other fighters (the first heroes and the legends) take the style that fits how they fight, five of them new:
boxer (fists up at the chin: Kael, Tarn), heavy (arms low, big overhead blows: Ashka, Aldric, Brann), iai (low, hand
at the hilt, a deep lunge: Sen), gun (the pistol held level: Jax) and bow (the full draw: Yara); the rest reuse the clan
styles (Nyra and Noct arc, Isolde thrust with her staff, Brakk stomp, and so on). 52 fighters in all; Itsuki, Bando (his
rubber arm, js/heroes4.js) and the ten heroes js/combo-flow.js already restyles are left as they were.
`SW.clanPoses.restore()` puts the old frames back.

## Sprites that look like their roster art (`js/roster-look.js`)

Each hero's roster image was laid next to their sprite; where they disagreed, the sprite's rig colours were set to the
art's: Brakk (bald, dark-skinned, grey-brown stone armour), Dyna (khaki and orange under the hard hat), Vesper (red
scarf), Fenn (navy armour, purple glow), Tessa (copper hair), Tarn (blue top), Yara (khaki, yellow sash), Sable (purple),
Garo (silver knight), Kova (orange, dark stripes), Taro (black mawashi), Rue (red coat, pink trousers), Fumi (black
ninja), and the darker skin of Vega, Apis and Ryo. The other heroes already matched. Colours only; stances
(js/clan-poses.js) stay on top. Itsuki and Bando are left as they are.

## No frozen fighters between moves (`js/hold-motion.js`)

Draw-only. Measured with every frame drawn in Nightmare and Hard matches, the poses still held one frame for half a
second or more were a hurt or stunned fighter (344 times, up to 3 seconds), a held guard (43 times) and the power-up (26
times). Now every hit lands with a short shake, a stunned fighter sways once the hit reaction is over (slumping
forward now and then), a held guard breathes and shifts its weight, and the power-up gathers before the cheer: hurt
holds went from 344 to 12 (none over 41 frames) and guard holds from 43 to 1. Itsuki is left as he is.
`SW.holdMotion.on = false` turns it off.

## Ultimates in every hero's element (`js/ult-fx.js`)

Draw-only (no damage, hitbox or timing change). While an ultimate runs, the hero's element (the skillfx style: bolt, ice,
fire, wind, rock, water, shadow, void ...) rises off them, a glow in its colour pulses under their feet and a ring goes out
now and then. Every ultimate hit bursts in the element where it lands, with a shockwave ring in the hero's colours and an
extra by element family: a bolt from the sky, frost shards, embers, rock debris, a splash, a ring of dark closing in,
rays of light, a swirl of wind, or a slash. The finishing hit (a knock-down or launch, or a hit far above the
ultimate's usual) bursts bigger, leaves the element's sigil under the target and flashes the screen. One target takes a
full impact at most every 4 frames, so ultimates that hit every frame stay readable.

## Melee in every hero's element (`js/melee-element.js`)

Draw-only. The Hidden Clans already threw their element on every hit (js/clanmelee.js); the other heroes' punches and
blades showed none of it. Now, for every hero who is not a Hidden Clans fighter, in Versus and the story: while a melee
hit is live the fist or blade glows in the element and sheds it along the swing; every J, W + J, S + J and air hit that
lands bursts in the element, bigger with each hit of the combo; and the fourth J, the launcher and the sweep add a
flourish by element family (the same families as the ultimates). One target takes a full effect at most every 3
frames. `SW.meleeElement.on` reports it.

## Skills in every hero's element (`js/skill-element.js`)

Draw-only. Skills already had the sigil and gather at the feet (js/skillfx.js), a motif per skill (js/skillanim.js),
cast poses (js/cast-motion.js) and shot trails; what was missing was the element on the hero's hand and on the target.
For every hero but Itsuki (his five skills each draw their own element): while a cast lasts the element gathers into
the casting hand, which glows and sheds it, with a flash and a ring on release; every skill hit bursts in the element
with a ring and an extra by element family (the same families as the ultimates: a bolt from above, frost shards,
embers, a gust, grit, a splash, the dark closing in, rays, a slash), bigger for heavy, launching and knock-down hits;
the element then clings to whoever was hit for a moment (embers rise off them, frost falls, sparks crackle, a faint
glow sits on them); and a shot that ends on a wall or a foe pops in the element. One target takes a full contact
effect at most every 4 frames. Tested on all 63 heroes' U, S + U, I and S + I in training: no errors, particles peaked
at 217 of 900. Skills that are not a plain cast (a dash, for example) skip the glowing hand but keep the rest.
`SW.skillElement.on = false` turns it off.

## Tarek's Chain Prison and Bando's rubber arm (`js/ninjas3.js`, `js/heroes4.js`)

- **Tarek's ultimate shows its chains.** Eight chains lock in from different angles (the screen's edges, the ceiling and
  the floor): the hooks fly out one after another, two binding loops close round the target once all eight are set, and
  the chains pull taut at the slam.
- **Bando punches with a real rubber arm.** One shared renderer (`SW.rubberArm`) draws a skin-coloured arm that
  stretches, sags and snaps back, ending in his glove. His J chain alternates shoulders, the third is an uppercut and
  the fourth a bigger fist; the launcher, the sweep and the air string stretch the same arm. Wind-Up coils it like a
  spring, Hundred Hands brings gloved fists in from the screen edges, and Reel In and Rubber Cannon use it too.

## Itsuki, the strongest (`js/ninjas7.js`, `js/itsuki-edge.js`)

Itsuki is the strongest fighter in the game on purpose; balance passes leave him out. Each of his five skills is one
element:

| Input | Skill | Element |
|---|---|---|
| U | Hellfire: three fireballs in a fan, each sets the enemy burning | fire |
| S + U | Storm Seize: he rushes in inside a cyclone; in Versus whoever it reaches is seized (no guard, perfect block or break gets them out), cut five times by wind blades and thrown away. A miss leaves the cyclone where he stops | wind |
| I | Heaven's Thunder: three strikes on the nearest enemy ahead, then one great bolt that stuns | thunder |
| S + I | Mountain Fang: stone fangs tear out of the ground toward the enemy; the last is a mountain that throws them up | earth |
| W + O | Great Flood: a wave on both sides, heals him 10% and gives back 25 energy, half the usual cooldown | water |

His other moves are stronger and never go on cooldown: Rising Five (W + U, the five elements rise in a spiral and home
in on the enemy), Burning Fist (J > U, a fiery rush into an uppercut), Thunder Palm (J > I, lightning on what the palm
touched), and Five Gates (S + O: 10 s of +30% damage, no cooldowns, and the elements fire at the enemy on their own).
His J chain, launcher, sweep and air string hit harder and reach further, each hit in an element, and every skill has a
pose of its own. Five Calamities, his ultimate, brings all five in turn. The Nightmare bot uses Storm Seize and two
learned routes for him (`params.itsuki` and `routes.itsuki` in `js/hardcore-data.js`).

## The Thorn King heroes (`js/thorn/`)

Eighteen fighters from the second book, *The Thorn King*. They are only in Versus, and **only the unlock code opens them**: no
feat, no story chapter and no number of wins does. While they are locked they are never picked at random and never appear in
Arcade, Survival or Tournament. In hero select they have a page of their own: **L** turns to it and back (or walk off the
bottom of the first page).

| Hero | Who | Fights with |
|---|---|---|
| Jun | the Water-Bearer | a yoke with two iron pails: he catches a blow, keeps half and pours the other half back |
| Ying | the Projectionist | a hand-cranked film projector: a train, a tiger, a general and a dragon step out of its light |
| Mu | the Thousandfold | a body that turns to steel, quicksilver, smoke or lead |
| Ten | the Underside Rider | a hovering board; walls and the ceiling are road to him |
| Shizu | the Blind Shot | a very long rifle, aimed by ear |
| Aster | the Sky-Welder | wings and lasers of light; she flies and shoots |
| Vector | the Drowned Engineer | a machine arm, three drones, and blueprints that turn to iron |
| Sala | the Deadwell Rider | a motorbike |
| Wick | the Boy Who Outran Fire | burning boots; he is the fastest of them |
| Glitch | the Girl in the Screens | windows, lag, copy and paste |
| Hither | the Seam-Walker | tailor's shears that cut holes in the air |
| Yon | the Porter | a travelling trunk with a whole street in it |
| Audra | the Far Voice | things that move because she means it |
| Rowan | the Empty Knight | a suit of armour with nobody inside |
| Gilda | the Golden Queen | hands that turn what they touch to gold |
| Somni | the Dream-Warden | moths, sleep and nightmares |
| Hugo | the Quiet Doctor | a doctor's bag, until **O** turns him into the Big One: a giant with five other skills |
| Motley | the Last Fool | juggling balls, a jack-in-the-box and a laughing fit |

- **One file per hero** (`js/thorn/<id>.js`): sprite, moves, effects, texts in three languages, the cinematic of the ultimate.
  `thorn-core.js` loads before them and holds what they share (registering, the second page of hero select, states such as
  *put to sleep*, *no skills* or *keys swapped*, and a second body for Hugo). `thorn-late.js` loads after every drawing layer and
  puts each hero's own entry into the tables that hold one entry per hero (strokes, emblems, stages of the ultimate, weights,
  kinds of skill, throws, balance). `bots.js` is made by a program: combos, when each skill lands and how far it reaches, for the
  Nightmare and Legend bots.
- **Their stories are in Hero Stories** (the title menu, or **M** in hero select), in a tab of their own: a page and a map of
  relationships for each, taken from the book. Anybody can read them, also while the heroes are locked. Under the faces of a tab
  stands the text about that part of the world; if it is longer than its box, **L** turns its pages. `tools/lore-build.js`
  makes `js/lore/heroes.js` and `js/lore/thorn.js` from the text of the two books; `tools/lore-test.js` draws every page in every
  language and looks for text that is cut off, covered or half translated.
- **Their pictures are loaded when somebody looks at them** (two each: the portrait on the second page, the wide one when a fight
  begins), so they add nothing to the start of the game for players who never open them.
- They follow the same rules as everybody else: five skills with a kind each (`js/clash.js`), an ultimate worth 47% of the
  opponent's health, a mode on S + O and an awakening on O.
- `tools/thorn-test.js` throws every move of every one of them (near, far, in the air, awakened), checks texts, tables, counters
  and throws, and that nothing they draw uses chance.
- Tested: every move of all eighteen without an error, in three languages; as Nightmare bots each of them wins 47 to 53% of 384
  rounds against the 64 older heroes, and Legend beats Nightmare with each of them in 80 to 100%; 33 seeded fights of the older
  heroes are the same as before, picture for picture; the page loads about 0.1 s longer and holds no more memory.
- An ultimate of theirs always ends with its last blow: the small hits before it leave an almost beaten enemy with 1 health.

## The Versus entrance (`js/vsintro.js`)

When a new pair of fighters meets (the first round of a match, each new Arcade or Survival opponent, each 3 vs 3 swap,
the Crater duel), a 2.5 s splash plays before ROUND 1: the screen splits on a slant in the two heroes' colours, their
portraits slide in from each side with their names, titles and who plays them (PLAYER 1, BOT ...), VS slams down
between them with a flash, sparks run along the split, and everything slides away. J / Enter skips it. In the arena each
fighter then arrives in a pillar of light and a burst of their element, with their name over their head until FIGHT!
The match waits while the splash plays. Rounds 2 and 3 of the same pair go straight to the round call; Training has no
intro. Tested: Player vs Bot (round 1 only, again for a new match), Bot vs Bot, Arcade, Training (none), skipping,
English, Spanish and Chinese.

## Ultimate finishers (`js/finisher.js`, `js/finisher-lines.js`)

**On again, silent (user's request):** the finisher plays whenever an ultimate lands the final blow, in 1 vs 1 and for
every fall in 3 vs 3, but with no voice and no extra sound effects: the hero's line is shown as a subtitle only and the
music plays on untouched (`SILENT` in `js/finisher.js`). What follows describes the spoken version.


When an ultimate lands the final blow (a Versus knockout, the Versus boss fight, or a boss in the story; never any other
blow), the moment becomes a short cinematic, about five seconds:
- slow motion while the camera pushes in on the victim, with a flash, shake, speed lines and rings; then a freeze and a
  slash of light;
- a full-screen finisher: the hero's ultimate art drifting closer over rays in their colours and particles of their
  element, the ultimate's name slammed in, the hero's name and title, the element word behind it all, one of their three
  voice lines spoken aloud with a subtitle typed out, and FINISH!; then a flash back into the knockout or the fight.
- Every fighter (all 43 heroes and the Convergence) has three original lines, each in English, Japanese, Spanish and
  Chinese. The voice speaks Japanese, English or Chinese (M switches it, and the choice is kept); the subtitle is in the
  game's language. Any key or a tap skips. The music drops while the line is spoken.
- Voices are the browser's own speech voices (Japanese falls back to English where a browser has no Japanese voice).
  Recorded voices and new finisher art are used automatically when present: list them in `assets/fin/list.json`, as
  `voice_<hero>_<0-2>_<ja|en|zh>.mp3` and `fin_<hero>.png`. Until then the art is each hero's ultimate art (the
  Convergence, which has none, shows its sprite). The sprites are pixel art, so there are no lip movements: the art pulses
  with the voice instead.
Tested: Versus knockouts by ultimate (Kael, Isolde, Vesper and the Convergence among others) play it and then hand back
to the knockout and the next round; a knockout by an ordinary skill does not; a story boss finished by an ultimate plays
it and the world resumes after.

## The final boss in Versus (`js/vsboss.js`)

The Convergence (the story's last form) is on the Versus roster, at the end (tile: CONV.), and only in Versus.
- **Boss fight.** In Player vs Bot, give the bot the Convergence and you fight the real boss: its own attacks (World Rend,
  Blink, Last Light, the last stand), its own health, no round clock. It is scaled by the bot level; the Versus bot, playing
  ten different heroes, won 76% of rounds against it on Easy, 32% on Normal and 13% on Hard.
- **Playable.** Anywhere else (your own pick, Player vs Player, Bot vs Bot, Tournament, Arcade, 3 vs 3) it is a fighter
  with the boss's moves turned into a player's: U Void Shard, S + U Rift Step, I World Rend, S + I Engine Light, W + O Engine
  Collapse, S + O Unravel, O Engine Form, W + I World's End (its own ultimate). Its sprite is Noct's frames in the
  Convergence's white and violet. At 0.72 damage (`V.tune`) it wins about 55% of bot rounds against the rest of the pool
  (65% at full damage): still the strongest fighter, as a final boss should be.

## Bosses: how they look (`js/bossfx.js`) and the final fight (`js/finalboss.js`)

- **Every boss** now has an entrance (letterbox bars, its name and title announced in its colour), an aura (a glow on the
  ground and motes rising off it; hotter and red once it is enraged), clear tells (it flashes during a wind-up and a glint
  pops over its head), a big moment when it enrages (rings, a burst, a shake), a death in a chain of bursts ending in a
  white flash and rays of light, and a health bar with a frame in its colour and a pale trail of recent damage.
  Looks only: no boss's timing, hitboxes or damage changed here.
- **The final fight is much stronger.** THE CONVERGENCE has 45% more health (2175), hits harder (25) and three new
  attacks, each with a clear wind-up:
  - *World Rend*: two waves of void columns across the whole arena, the second filling the first one's gaps. Void cannot
    be guarded: read the lines on the floor and stand in a gap.
  - *Blink*: it vanishes and strikes from behind you, twice.
  - *Last Light*: at 30% health it rises, gathers the Engine's light and bursts it outward in a huge ring, then falls.
  Below 30% it is unravelling (the screen's edges pulse violet): faster, 20% more damage, attacking more often. A halo of
  void shards turns round it, and it leaves afterimages when it moves fast. The Director learns Blink once enraged, and
  his first two forms have 10% more health.
- **A checkpoint.** Losing to the last form restarts the fight at the last form (with your partner, a full bar, two
  healing items and your ultimate), not back at the Director. Winning clears it.

Measured with the scripted players (all three forms back to back, level 23, Kael / Nyra / Brakk, 6 runs each):
before, the careful player won 11 of 18 runs; now 4 of 18, nearly always falling to the last form. From the checkpoint,
one attempt at the last form succeeds 4 of 8 times as Kael, 7 of 8 as Nyra, 8 of 8 as Brakk. The button-masher never
wins, before or after. (The first try of the new attacks made the fight easier: the careful player simply guarded their
long wind-ups, so World Rend became unguardable and the openings after Last Light shorter.)

## Story stages in Versus (`js/stages.js`)

Nine stages, each a place from the story, with platforms at several heights in the manner of a platform fighter:
jump up onto them, stand and fight on them, drop through with S + K. Each has a twist:
- **The Noble Ring** (Act 5): the tournament stage. Two low platforms and one high one, no tricks.
- **The Skylift** (Act 5): two cargo lifts ride up and down on either side, carrying whoever stands on them.
- **The Ballast Decks** (Act 2): now and then the ballast shifts (GRAVITY SHIFT): for six seconds everyone floats and
  jumps about three times higher, and the top decks come within reach.
- **The Glass Sea** (Act 3): glass platforms crack under anyone who stands on them, shatter after about a second and a
  half, and grow back five seconds later.
- **Platform Zero** (Act 1): every sixteen seconds, after two seconds of warning (TRAIN INCOMING and red lamps), a train
  crosses the floor. Anyone on the floor takes a heavy hit (14, through a guard); the platforms are safe.
- **The Engine Core** (Act 5): every fifteen seconds the Engine turns (the new layout blinks first) and its four plates
  slide into a new arrangement, carrying whoever stands on them.
- Three from the Hollow Crown's invasion (the new story mode's last chapters):
  - **The Tether Fields**: every ten to fourteen seconds, after GALE FROM THE WEST (or EAST), a gale blows for five
    seconds. It pushes everyone the same way: a little on the ground, less in guard, most in the air.
  - **The Heartroot**: the four root platforms each wither (they shake and dry out first), drop away and grow back
    five seconds later. Every twenty seconds or so the rootlight floods the floor (ROOTLIGHT RISING): for about three
    seconds, anyone on the floor takes 6 and is popped up, again every 40 frames. No root lets go while it is coming.
  - **The Crown over the Crater**: the Hollow Crown hangs in the sky and its legion marches along the far rim. Every
    ten seconds or so it marks a spot under each fighter and one more (THE CROWN STRIKES); a second and a third later
    chains slam down on them (13, through a guard, knocks down). Step aside.

They are in the Stage list (and Random). While the Stage row is chosen in the Versus menu, the help panel shows a small
picture of the stage and a line on what it does (versus.js shares its menu rows as `V.menuRows` for this). On a stage with a
twist, H there turns the hazards off or on (kept with the profile): off keeps the layout and the lifts, and stops the
train, gravity shifts, the Engine's turns, cracking glass, the gale, the roots and rootlight, and the chains. The bots use them: they climb to a platform when their foe is above, sometimes on
their own, and drop down after a foe below. They also get off the floor when the train or the rootlight is coming, and step out from under the Crown's marks: an Easy bot notices
the warning about half the time, Normal three times in four, Hard always.
Tested: all 64 Versus heroes in bot matches across the six stages, and a 3 vs 3, with no errors. The bots spend 13 to
43% of a fight on platforms. Riding, dropping through, shattering, the train (14 to whoever is on the floor, nothing to
whoever is up on a platform), low gravity (a jump of 34 px becomes 111) and the Engine's turn were each checked.
The three invasion stages: Hard bot matches with no errors, 23 to 27% of a fight on platforms; the gale moves a
standing fighter about 30 px a second and a falling one about 80; Hard bots took 5 chain hits from 18 marks.
versus.js shares its stage list (`V.STAGES`) so this file can add to it.

## Crazy stages in Versus (`js/crazy/`)

Fifteen more stages, built on the same machinery (each is also an entry of `SW.stages.DEF`, so platforms, drop-through,
the menu picture, H for hazards and the bots' climbing work the same way). `crazy-core.js` holds the shared parts
(registering a stage, moving platforms, twist timers, hits and launches, bot help, pixel-art paint helpers);
`crazy-sky.js`, `crazy-land.js` and `crazy-far.js` hold five stages each. Backdrops are painted once in code (dithered
skies, hue-shifted ramps, creatures through `js/pixel-kit.js`), floors are painted over the baked tiles.
- **The Sky Leviathan**: the floor is a sky whale's back above a sunset cloud sea. Its blowholes erupt (THE LEVIATHAN
  BREATHES): a geyser throws whoever stands over it high, no damage. Bots step away from the hole.
- **The Orbital Wreck**: a wrecked station over a planet. Low gravity all the time; three wreckage platforms drift.
- **The Endless Fall**: a slab falling beside an endless tower. Rubble rises from below as platforms and breaks apart at
  the top; falls are a little slower.
- **The Event Horizon**: a black hole overhead. When it pulses (THE STAR PULLS) everyone is pulled toward the middle for
  four seconds, the air most of all.
- **The Skyfall Observatory**: a meteor shower (METEOR SHOWER): rings on the ground mark where each meteor lands (9 to
  whoever it hits on the way down, 7 in the splash). Bots step out of the rings.
- **The Giant's Table**: tiny fighters on a giant's dinner table; its eye follows the fight. A fingertip flicks a marble
  across the floor (MARBLE! JUMP IT): jump it or take 10. Platforms are safe. Bots hold back and jump it.
- **The Dragon's Hoard**: a dragon wakes on its gold and breathes fire across the arena, low (FIRE LOW: CLIMB!, the
  platforms are safe) or high (FIRE HIGH: GET DOWN!, the floor is safe). 11 to whoever it catches.
- **The Singing Dunes**: a worm follows one fighter under the sand (the sand trembles), settles, then bursts up: 13 and a
  launch. Bots step away from the tremor.
- **The Frozen Mirror**: a frozen lake under the aurora, something vast frozen in the ice. The floor is slippery:
  fighters slide when they start, stop or are hit (a hit or a dash still starts at full speed).
- **The Midnight Express**: the roof of a speeding train. Low bridges sweep over it (LOW BRIDGE!): anyone up high (on a
  rack or in a jump) takes 12; the roof is safe. Bots come down and don't jump.
- **The Pinball Palace**: inside a pinball machine. The walls are bumpers: a fighter knocked into one bounces back out
  (once in 45 frames); two kickers on the floor near the walls fling whoever steps on them up.
- **The Last Disco**: a rooftop dance floor at the end of the world (the moon is broken). A roaming spotlight charges the
  energy of whoever stands in it (0.3 a frame, about 18 a second).
- **The Drowned Galleon**: a ghost ship in a storm. The deck rolls every ten seconds: whoever stands on anything slides
  downhill (up to 0.45 px a frame, half in guard); the sea tilts against it, lightning flashes.
- **The Midnight Carnival**: a haunted carnival. Four Ferris wheel cars are platforms riding the wheel; now and then the
  wheel lurches (THE WHEEL LURCHES) and spins four times as fast for two seconds.
- **The Sunken Reef**: a tidal grotto. The tide rises and falls every 25 seconds (THE TIDE COMES IN); under water,
  gravity is halved and fighters sink slowly.

Six more since 2026-12-26, on the same parts, three each in `crazy-storm.js` and `crazy-titans.js`:
- **The Voltage Wheel**: a rotor with three arms turns in the middle. When they go live (HIGH VOLTAGE), whoever one of them
  sweeps over takes 8 and a launch; near the hub and out past the arms it is safe.
- **The Dragon Dance**: two dragons fly through the arena, and their backs can be ridden. When they meet face to face
  (THE DRAGONS CLASH) their breath bursts in the middle: 11.
- **Twister Alley**: a tornado hunts along the road (TWISTER ON THE ROAD). It lifts whoever it catches and throws them out at
  the top (9), and it drops trucks where the marks are (11).
- **The Hydra's Deep**: three heads, three breaths, 9 each. Fire sweeps the floor (FIRE: CLIMB!), frost grows spikes (FROST:
  STEP ASIDE!), storm fills the air (STORM: GET DOWN!).
- **The Clock Tower**: the floor runs on two belts. When the bell tolls (THE BELL TOLLS) they turn round and the pendulum's
  blade swings through the arena (10). Two weights hang on one chain: stand on one and the other goes up.
- **The Molten Colossus**: a titan's face pours out lava. When it wakes (THE TITAN WAKES) the lava rises over the floor, 8 and
  a launch for whoever is in it, and four slabs float up.

Tested: bot matches on all 41 stages with no errors and nobody stuck; over several hundred rounds neither side of the new maps
does better than on the plain arena.

H on the Stage row turns every twist off (the layouts, drifting wreckage, rising rubble and the wheel keep moving).
Names, menu lines and warnings are in Spanish and Chinese. Tested (tools/crazy-test.js): on every one of the fifteen a
bot-vs-bot match runs to the end with no errors at Hard vs Hard, Nightmare vs Nightmare, Easy vs Normal and with the
twists off; 3 vs 3 on five of them; player vs bot on four; Random picks them. Each costs under 3 ms a frame. A picture
of all fifteen: recordings/crazy-maps-sheet.png (outside the repository).

## Awakening in Versus (`js/vsawaken.js`)

In Versus an awakening (O) now holds one ultimate: the ultimate plays out, then the hero goes back to normal (or the
awakening runs out of time first, as before). While awakened an ultimate costs one square (100 energy) instead of all four, so
one awakening used to hold several. The label "One ultimate left" shows under the awakened fighter's bars. The awaken meter
also fills at half the rate per hit (taken or landed) in Versus. Training's endless mode is unchanged, and so is the
story. Tested in bot matches: the awakening ends the frame after its ultimate; in one sample the meter gained 0.41 per
point of damage against 0.61 before.

## How hits and shots read (`js/combatfeel.js`)

- **Hit flash.** A fighter who was hit used to turn into a solid white silhouette for 7 to 10 frames (the 4-frame flash
  stood still during hit-stop). Now: 2 frames of white, then a white glow fading over 5 more, counted in real frames. While
  the hit-stop holds, the one who was hit shakes by a pixel.
- **One damage number per hit in Versus.** A hit there made two numbers (the attacker's and the victim's); now one, red,
  gold for a heavy hit (burns keep their orange). A quick second hit's number sits above the first instead of on it.
- **Shots that read.** Every hero's shot leaves a tapered streak in its colour and carries a brighter glow.
- Draw-only. Tested: bot matches for all 64 Versus heroes with no errors; drawing a frame takes about 1.3 ms.

## Victory poses and clan swings (`js/herostyle.js`)

- **A victory pose for every fighter.** The winner of a Versus round used to strike one of four shared poses. Each
  fighter now has their own: one of sixteen stances (fist to the sky, arms folded, blade raised, a bow, both arms up,
  pointing, kneeling, flexing, a salute, looking back, arms spread, a low crouch, weapon planted, a shrug, a jump for joy,
  hands together), bent to that hero (every joint shifted by the hero's own amount, breathing at their own pace), with
  their element rising, circling, raining or bursting around them. Baked per hero the first time they win.
- **A swing of their own on every hit.** Every J hit, not only the fourth, draws a swing in the fighter's colours. The
  Hidden Clans each have their own (an arc, claw marks, a thrust, a palm ring, a fan, a ribbon wave, a ground stomp, a
  spiral, a cross cut or magnetic pulses, growing through the combo; Itsuki's turn through his five elements). Everyone
  else swings by how they fight: a blade cuts arcs, down and up in turn; fists throw short jabs, a hook and a burst.
- Draw-only: no timing, hitbox or damage changes. Tested: all 64 fighters bake a pose; 19 bot matches across the 38 clan
  fighters drew all ten swing kinds with no errors.

## Skill animations, one per skill (`js/skillanim.js`)

Every skill of every fighter (U, S + U, I, S + I, W + O and the ultimate: 264 in all) has its own cast animation in the
hero's colours, on top of what the skill already shows: a throwing swoosh with a muzzle star, sweeping crescents, bursting
spokes and rings, a crack racing along the ground, rising streaks, a closing reticle with falling streaks, speed lines, a
closing slit of light, a turning glyph circle, spiral arms, and for ultimates three rings, long spokes and bands of light
across the screen. Eleven kinds; which skill uses which is listed in the file, and each skill's count, tilt, size and
rhythm come from its own name, so no two look the same. Draw-only: no timing, hitbox or damage changes. Tested: all 264
fire their animation in Versus with no errors.

## Signature skills, element melee and skill effects (`js/signature.js`, `js/clanmelee.js`, `js/skillfx.js`)

- **A signature skill for every hero (W + O).** 43 new skills, one per hero, story and Hidden Clans: 75 energy, a 7 s
  cooldown, a fifth slot on the HUD. In the story it is known together with the hero's I move, so old saves have it.
  A Versus bot throws it in place of I one time in five. Examples: Kael's Ball Lightning drifts ahead zapping everything
  near it; Nyra's Frost Bloom rings her with freezing spikes; Maren's Tidal Wave carries foes along; Vega's Gravity Well
  pulls everything in and collapses; Dune's Sand Maw closes on the nearest foe; Corvin's Murder of Crows; Garo's Twin
  Wheels go out high and low and come back. Esc > SKILLS lists each one with its description.
- **The Hidden Clans are locked until the unlock code is entered** (Versus pick screen: J on a locked card offers the code;
  there is no story feat for them). Until then they are not offered as Arcade, Survival or Tournament opponents. (`lockedVs` in `js/heroes4.js`.)
- **The Hidden Clans fight in their element.** The eighteen ninjas used to borrow a shared J combo (Dune swung Brakk's).
  Each now has a combo of their own: every hit throws their element (sand, lightning, water, fire, shadow, ink, crow
  feathers, spores, bone ...), and the fourth J ends in an element finisher: Dune's sand wave, Sable's lightning arc,
  Nami's water whip, Corvin's crows, Garo's returning wheel, Oda's bell toll and so on. A finisher deals a quarter of the
  last hit again: it is the element's flourish more than a second blow.
- **Every skill looks like its element.** Each hero has an element style (colours, particle shape, how it moves). Every
  skill turns a sigil under the hero's feet as it is cast (bigger for I, S + I and the power-ups, a pillar of light for
  the awakening and the ultimate), energy hits burst in the element, shots shed it as they fly, and a running power-up
  lets it drift off the hero. Effects only: no timing, hitbox or damage changes.

Tested: each of the 43 skills in Versus (no errors; against a foe standing 60 px away a median of 23 damage, up to 45,
less for the close-range or scattered ones such as Sen's petals and Thorne's spikes),
in the story (learned with the I move, 75 energy, the HUD slot), the Skills tab and the controls screen in English,
Spanish and Chinese. Versus balance, bot against bot, 192 games a hero: win rates spread from 38 to 63% (before: 43 to
61%); the Hidden Clans average 52-54% against 46-48% for the story heroes. Extra reach and finishers that pulled the foe
back in were tried and removed (Pell's made a combo loop the bot won 70% with). Re-solving `V.tune` (tools/versus-balance.js)
would even the rest out.

## Moves update (`js/moves.js`)

- **A new S + I skill for every hero.** One bar of energy, the hardest-hitting move short of the ultimate. A hero knows it as soon
  as they know their I move, so old saves and Versus have it at once.

  | Hero | S + I | What it does |
  |---|---|---|
  | Kael | Rising Storm | Lightning uppercut: four hits that carry enemies into the air with you |
  | Nyra | Stilled Verse | Three waves of frost, each reaching further; the third freezes solid |
  | Fenn | Hound's Leap | Leaps onto the nearest enemy; the landing throws everything nearby into the air |
  | Isolde | Eyrie Spire | A spire of ice bursts up under the nearest enemy |
  | Brakk | Warden's Wall | A slab of bedrock ploughs forward, shoving everything ahead of it |
  | Pyra | Forge Breath | A long gout of fire: seven hits, everything left burning |
  | Gale | Downdraft Kick | Up on the wind, then a dive kick and a gust where he lands |
  | Ashka | Caldera | Lava columns break out on both sides, further off each time |
  | Dyna | Recoil Blast | A shaped charge at arm's length; it throws enemies away and kicks her backwards |
  | Vesper | Pinned Shadow | Nails the nearest enemy's shadow down; a moment later the shadow bites |
  | Orin | Back Door | Opens a door behind the nearest enemy; the lance through it knocks them toward him |
  | Mira | Hall of Mirrors | Four mirrors close round an enemy, fire in turn, then shatter |
  | Noct | Lights Out | The screen goes dark; he reappears above the nearest enemy, blade first |
  | Bando | Reel In | The long arm grabs the first enemy and drags it back for a second hit |
  | Aldric | Vanguard | A shoulder charge that carries enemies along, then one great stroke |
  | Sen | After the Bell | Passes through everything; the cuts land when he sheathes the blade |
  | Vega | Fall Up | Turns gravity over: enemies fall into the sky, hang, and are thrown down |
  | Tessa | Second Hand | A giant clock hand sweeps overhead and down, stopping what it catches |
  | Jax | Lucky Coin | Flips a coin and shoots it: five bullets seek the nearest enemies |
  | Ferra | Scrap Press | Two walls of scrap slam together on the nearest enemy |
  | Kiri | Paper Gale | A ring of paper blades turns round her: five cuts, the last one launches |
  | Tarn | Thousand Miles | Appears on one side of an enemy, then the other: three kicks and a launcher |
  | Maren | Brine Bubble | Seals an enemy in a ball of sea water; when it bursts, it heals her |
  | Yara | Fan of Five | Five arrows off one string, in a fan |
  | Brann | Bear Hug | Grabs the nearest enemy, squeezes three times and throws it |

- **Cooldowns**, so a skill cannot be thrown again straight away. Defaults are in `CD` (frames); `CD_FOR` overrides one ability.
- **Combos.** Chaining a normal that connected into the next normal, or cancelling it into any skill, steps you in after the target
  and holds it long enough for the next hit. `ST.movesAll()` in `tools/story-test.js` fires every move and tries every route on a
  Training dummy. Result for all 25 heroes: the J x4 chain is a 4-hit combo, and J J J links into U (23 heroes), I (23) and S + I (25).
  The moves that do not link are the ones that are not hits (lobs, mines, decoys, counters, Tessa's Rewind, Kael's totem) or that
  hit a second time later (Kiri's paper double, Maren's returning wave).
- **Look.** Skills gather and release, shots leave trails in the hero's colour, heavy hits throw streaks, heroes squash and stretch
  on jumps and landings, and S + I draws speed lines. A skill can show its own pose (`p.pose = [anim, frame]`).
- **Effect art.** Ten nine-frame effects made with Higgsfield (hit, lightning, ice, fire, rock, wind, blast, shadow, rift, light)
  are in `assets/fx`, drawn on heavy hits and where the big skills land. The prompts are in `tools/higgsfield-fx.json`.
  `tools/fit-fx.ps1` cuts each generated 3 x 3 sheet into a strip, turns its nearly-black background to true black (the strips are
  drawn additively, so anything lighter shows as a box) and writes `list.json`, which is what the game reads. To drop an effect,
  delete its strip and run the script again; the game then uses its built-in particles for it.
- The move layout (a third skill on S + I, cooldowns per move) follows the open-source Bleach vs Naruto engine. Only how its
  moves are organised was used; no code, characters, art or sound from it is in this game.

## What is in this build

- **Heroes:** Kael (starts at the bottom, in Deepline; energy = Volt) and Nyra (starts at the top, in Aurelia; energy = Resonance).
  Both start with only basic attacks and get moves back through Memory Shards, on the same schedule.
- **Four unlockable elemental heroes**, each with a signature summon and a full kit (skill, alt skill, special, power mode, awakening, ultimate):
  | Hero | Element | Signature | Unlocked by |
  |---|---|---|---|
  | Fenn | Thunder | Thunder Wolf: a lightning wolf that hunts enemies down | Finishing Act 1 on Kael's story |
  | Isolde | Ice | Ice Bird: seeks out up to four enemies and freezes them | Finishing Act 1 on Nyra's story |
  | Brakk | Earth | Earth Dragon: a stone serpent that ploughs through everything | Winning 3 ranked fights in the Pit Arena |
  | Pyra | Fire | Fireball and Sun Flare: explosions and burning | Landing a 20-hit combo |

  Every bonus hero wakes in their own tutorial zone (see **Story structure**), then joins Kael's or Nyra's road for the rest of Act 1
  with their own abilities standing in for that hero's.
  On the hero select screen, **U** opens "Unlock all heroes", which takes a 4-digit code (ask the author; only its hash is stored, in `js/data2.js`).
- **Four more heroes** (ten in all): **Gale** (wind: Wind Blade, Updraft, Cyclone), **Ashka** (lava: Magma Glob, Lava Geyser, Molten Wave),
  **Dyna** the weapon artist (Grenade, Proximity Mine, Rocket) and **Vesper** the ninja (Star Volley, Smoke Step, Phantom Rush).
  Story unlocks: find 3 hidden shards, reach level 8, buy 5 upgrade levels, win a Versus match against the bot.
- **Ten more heroes: the legends** (twenty in all, `js/heroes4.js`). Each has a full kit, an ultimate, their own sprite, tutorial and Act 2 secret.
  They are **much stronger** than the first ten (+50% damage, +40% health, faster energy) and they are **earned**: each stays locked in the
  story *and* in Versus (PvP and PvB, either side) until its feat below is done, or until the unlock code is entered
  (hero select: U; Versus pick screen: confirm on a locked hero). The code itself is not in the repository, only its hash.
  | Hero | What they are | Special rule | Kit (U / S+U / I) | Unlocked by |
  |---|---|---|---|---|
  | Orin | Rift-walker | **Perfect guard = between worlds**: untouchable for 5 s or until he attacks; that attack is an ambush (+50%) | Rift Bolt (through walls), Fold (drags an enemy to you), Gate Lance | Land 5 perfect guards |
  | Mira | Mirror-walker | Same rift guard (4 s), and she leaves a reflection that shatters | Glass Fan (bounces), Reflection (decoy), Prism (split beam) | Find any Act 2 secret |
  | Noct | Void swordsman | Same rift guard (3 s), but the ambush is double damage | Unseen Cut (lands on the enemy, ignores shields), Afterimage (delayed cut), Null Crescent | Finish Act 2 chapter 1 |
  | Bando | Long-armed brawler | Every punch reaches across the room | Long Jab (half the screen, through bars), Slingshot (yank them or sling yourself), Wind-Up | Beat the Scrap Baron |
  | Aldric | Greatsword knight | Wide perfect guard that counter-cuts automatically | Earthcleave, Oathkeeper (brace: take a quarter, answer with the blade), Iron Tempest | Reach level 12 |
  | Sen | Quick-draw swordsman | Stand without attacking for a moment: the next Draw is a TRUE DRAW (double damage, twice as far) | Draw (dash-cut), Falling Leaf (launcher), Three Breaths | 40-hit combo |
  | Vega | Gravity | Hold jump in the air to fall slowly | Heavy Star (pulls, then bursts), Crush, Singularity | Find 8 hidden shards |
  | Tessa | Time | A perfect guard freezes nearby enemies | Stopwatch (2.5 s freeze), Rewind (back 3 s, with that health), Slow Hour (stops enemy shots) | Finish 3 heroes' tutorials |
  | Jax | Six-shooter | Every sixth Quick Shot is a DEAD-EYE (triple, pierces) | Quick Shot (15 energy), Trick Shot (ricochets), Fan the Hammer | Hold 1500 creds |
  | Ferra | Magnet and scrap | Polarity alternates pull / push | Sawback (out and back), Polarity, Scrap Halo (orbiting blades) | Buy 12 upgrade levels |

  The hero grid switches to two rows of ten once there are more than ten heroes (legends carry a gold mark); a hero with no splash
  art shows its sprite there. **Splash art for these ten** is in `assets/bg` (`hero_<id>.png` 96x128, `ult_<id>.png` 520x260; full-size
  originals in `assets/source`); the game picks the files up by name. The prompts are in `tools/higgsfield-heroes3.json` (ten 3:4
  portraits and ten 2:1 ultimate cut-ins, same style as the first ten). To redo a picture, delete its file in both folders, then with
  the Higgsfield key set (`$env:HF_KEY`) run `tools/higgsfield-generate.ps1 -Manifest tools/higgsfield-heroes3.json` and
  `tools/fit-art.ps1`.
- **Five more heroes** (twenty-five in all, `js/heroes5.js`). Original characters with a full kit, an ultimate, an S + I skill, their
  own sprite, tutorial and Act 2 secret. They are ordinary heroes, not legends: unlocked by a feat in the story, open in Versus
  from the start. The hero grid goes to three rows.

  | Hero | Element | Trait | Skills (U, S + U, I) | Unlock |
  |---|---|---|---|---|
  | Kiri | Paper | A paper double repeats every skill at half strength | Paper Star, Fold Step (blink through enemies), Crane Flock | Win the duel at the Crater |
  | Tarn | Momentum | Each hit in a row adds 4% damage, up to +50% | Step Kick (through a line), Rising Knee (launcher), Hundred Paces (eight kicks) | Finish Act 2 |
  | Maren | Water | Skills heal her for a quarter of their damage | Brine Lash (pulls), Tide Pool (heals her, slows them), Undertow (drags enemies in) | Finish 6 heroes' tutorials |
  | Yara | Longbow | Arrows hit harder the further they fly, up to +80% | Long Arrow, Vault Shot (springs back, pins), Arrow Rain | Reach level 15 |
  | Brann | Fury | Hits harder the less health he has, up to +60%; kills heal him | Maul (two swipes), Roar (stops everything nearby), Landslide (charge and slam) | Find 15 hidden shards |

  Their splash art is in `assets/bg` like everyone else's; the prompts are in `tools/higgsfield-heroes4.json` (same two commands
  as above, with that manifest).
- **Ultimates for everyone:** hold W and press I with a full energy bar (all three segments, in Versus four), or with one segment while awakened.
  Each hero has its own sequence: lightning storm, screen-wide cut, wolf pack, deep freeze and shatter, stone dragons and rock pillars,
  meteor rain, twin giant tornadoes, a floor of lava geysers, a carpet of bombs, a flurry of teleporting cuts.
  In the story, awakening and the ultimate arrive with the Act 1 boss memory.
  When an ultimate starts, the fight freezes for a moment and a band of that hero's splash art crosses the screen
  (`assets/bg/ult_<hero>.png`; prompts for these and the Versus arenas are in `tools/higgsfield-ults.json` and `tools/higgsfield-arenas.json`).
- **Versus mode** (title menu): Player vs Player on one keyboard, or Player vs Bot (Easy / Normal / Hard / Nightmare / Legend), best of three, on ten arenas or a random one.
  Three arenas exist only in Versus: Crater Rim, Aurelia Spire and Deep Foundry.
  **Bot vs Bot** is a watch mode: pick both heroes and each bot's level (Easy / Normal / Hard / Nightmare / Legend), then watch; Speed
  (menu or Esc) runs the fight at normal, double, four times or half speed.
  **Speed: Slow** plays any Versus fight at half speed: fighters, stage, effects and round clock together (the Speed row in the
  Versus menu, or Esc in a fight). With a player in the match the choices are Normal and Slow. Online matches are always Normal,
  and story duels keep the story's speed. `V.rate()` in `js/versus.js` tells the main loop in `js/game.js` how fast to tick.
  **Format** (Player vs Bot, Player vs Player, Bot vs Bot): 1 vs 1, best of three; or 3 vs 3, a team battle. In 3 vs 3
  each side picks three heroes (Esc takes back the last pick), then the Team Order screen sets who fights first (J on one
  hero, then on another of the same team, swaps them). When a hero falls or loses on time, that side's next hero steps in;
  the hero still standing stays with the health they had left plus 20% (and their energy). The last team standing wins.
  The three squares under each health bar show the team: out, fighting, waiting.
  **Tournament**: a knockout bracket, 1 vs 1, best of three. Bracket: 8 heroes, 16 heroes, or All heroes (every hero open
  in Versus, up to 32; byes fill the bracket). Your entry: Play (pick a hero; you fight your own matches, always on the
  left) or Watch (bots only). Every other match is bot against bot at the menu's bot level: watched at the chosen speed,
  or settled at once in silence with "Bot matches: Skip". The bracket screen is two-sided (the final meets in the middle),
  shows each result, the next match and the champion; Esc > quit in a match leaves it unplayed (the tournament is kept;
  see Saved tournaments). The code is in `js/versus.js` (`startTour`, `settle`, `tourNext`, `drawBracket`).
  **Arcade** (one player, 1 vs 1 or 3 vs 3): six stages against bots that get harder (Easy, Easy, Normal, Normal, Hard,
  Hard); each stage is a full match against a random hero or team, and the last is led by a legend at the Aurelia Spire.
  A lost stage can be continued (the stage is fought again; continues are counted). The clock counts fighting time
  only. The best clear for each format (fewest continues, then fastest) is kept in localStorage `shattered-worlds-arcade-v1`.
  **Survival** (one player, 1 vs 1 or 3 vs 3): bot after bot, one fall each, until your hero is down (in 3 vs 3 your three
  heroes are your lives and step in as each falls). The hero still standing keeps their health plus 20%. Opponents are
  Easy for fights 1-3, Normal to 8, then Hard with 10 more health per fight after the 10th; every 10th is a legend.
  Best run per format (most wins, then fastest) is kept in localStorage `shattered-worlds-survival-v1`.
  The first ten heroes and the newest five are available in Versus whether or not they are unlocked in the story; the ten legends must be earned (see above). Player 2: arrow keys, and 1-6 on the number pad
  (or 7 8 9 0 - = on the top row) for attack, jump, dash, skill, special, awaken.
  Versus has its own energy rules: energy comes mainly from landing hits (and from being hit), and holding attack + jump
  charges it at about half the story's speed. The menu's "Energy gain" row sets Slow / Normal / Fast.
  **Four squares, not three:** an ultimate takes all four, or one while awakened. A fighter who is hit by an ultimate gets nothing
  from it: until it is over neither the energy bar nor the awakening bar moves. The story keeps three squares and its own rules,
  in its duels too. `SW.game.enMax()` is how much a full bar holds right now, 300 or 400: code that fills, spends or draws the
  bar asks it.
  A perfect block (guard in the last few frames before a hit lands) stuns the attacker: one second for a direct blow,
  half a second for a projectile or summon. A stunned fighter cannot move or escape. Ultimates cannot be interrupted.
  Bots turn a well-timed guard into a perfect block 10% / 25% / 45% of the time on Easy / Normal / Hard, and never twice
  within three seconds (it was 15 / 40 / 70% with no gap, which made Hard bots stun-lock the player).
  The numbers are at the top of `js/versus.js` (`SQUARES`, `GAIN`, `PASSIVE`, `CHARGE`, `HIT_*`, `STUN_*`, `BOT_PERFECT`).
  **Training: Your hero / Dummy hero** in its pause menu switch either fighter on the spot (left / right; locked heroes are skipped).
  **Training** is the third Versus mode: no timer and no knock-outs, both fighters heal when left alone, the player has
  endless energy, and the hero's moves are listed on screen. The dummy can stand still, guard, attack every two seconds
  (for practising perfect blocks) or fight back like a bot, and a counter shows the hits and damage of the last combo.
  **Esc pauses any Versus fight.** The pause screen has the full move list for both fighters (inputs, energy cost and what
  each move does) and, in Training, the dummy, endless-energy, on-screen-moves and reset options. Quitting a fight is on that screen.
  **Versus balance:** every hit landed in Versus is multiplied by the attacker's entry in `V.tune` (top of `js/versus.js`);
  the story is not affected. The ten legend heroes have no entry on purpose: they are meant to be super strong and win about
  87% of rounds against everyone else. The table evens out the other fifteen against each other. It was derived from a bot
  tournament (`tools/versus-balance.js`: every pair of those fifteen, both sides, bots on Normal). Untuned, their win rates
  ran from 30% to 77%; with the table they run from about 41% to 59%.
  Re-solved on 2026-11-15 with all 34 non-legend fighters in one pool (the fifteen, the 18 Hidden Clans, the Convergence):
  37-64% before, 40-59% after in a check run (2 rounds per ordered pair, about plus or minus 4% noise). The Hidden Clans'
  entries are in `js/ninjas1.js`-`ninjas3.js`; the Convergence keeps 0.72 (`js/vsboss.js`) and stays a little strong on purpose.
  Re-run the tournament after adding or changing heroes: `VB.solve(10)` adjusts the table, `VB.table()` prints it.
  **Rival Duel** (fourth Versus mode, and a hook for the story): one fall, no clock, on the Crater Rim, against the lead hero
  of the other road (Kael's road meets Nyra, Nyra's road meets Kael), with the rival driven by the Versus bot.
  The story starts the same fight with `SW.versus.duel({ rival, diff, title, rivalName, canQuit, onEnd })`: the player fights
  with their real level, upgrades and unlocked moves on a copy of the save, the rival mirrors that progress, the story is
  frozen meanwhile and comes back exactly as it was, and `onEnd` gets `'win'` or `'lose'`. A lost duel can be retried on the
  spot. The full contract is in the comment above `V.duel` in `js/versus.js`.
- **Upgrades:** pause menu > UPGRADES. Spend creds on seven tracks, five levels each: combo damage, skill damage, special damage,
  max HP, energy gain, guarding, awakening length.
- **Status effects:** burn (damage over time) and freeze (held in place; bosses resist most of it).
- **7 of the 12 zones:** Deepline Slums, Neon Market, Pit Arena, Old Metro / The Sump, Med-Lab Sector 7, Skyport, Rust Flats / Scrapton.
  The other five are on the world map as Act 2 / 3.
- **4 bosses** with phases and telegraphs: Tusk, Warden-01, Grist the Rat King, Captain Brandt.
- **11 enemy types** from the GDD table (thug blocks every 3rd hit, drones burst-fire and explode, enforcers must be hit from behind,
  Husks only take energy damage, crawlers are armoured from the front, and so on).
- **Systems:** 10 main missions, dialogue with portraits, major shards with flashback cutscenes, hidden minor shards, levels and stat points,
  assists, shop, Pit Arena waves, save points plus autosave, world map, pause menu (missions / skills / journal / stats / system).
- **Balance** was tuned against two scripted players (T.bench() in 	ools/harness.js): one that only mashes attack and one
  that guards, slipsteps and heals. Regular fights cost the masher far more health, and every boss beats the masher most of the
  time while the careful player wins with roughly 30-45% health lost. Bosses counter-attack after five free hits.
- **The story is complete:** Act 1 (a tutorial per hero), Act 2 (the Surface and the Crater) and Act 3 (six missions and the ending).
- **Cyber mods and crafting** are in (see "Cyber mods" above).
- **Heat and factions** are in (see "Heat and factions" above), and the fourth faction, the black market, too (see "The
  Ember Ledger" above).
- **Side quests:** 4 of the design document's 10 are in (see "Side quests" above).
- **Day/night and radiation** are in (see "Day/night and radiation" above). Every system in the design document is now built,
  apart from shop hours (only the black market keeps them: it trades at night).

## Story structure

> **Removed (2026-11-17):** the first story mode is gone; The Hollow Crown (`js/saga/`) is the only story. Its world (places, enemies, bosses, art, duel balance) lives on in `js/world-*.js` (see the Code map); the missions, scenes, secrets and quests described below no longer exist.

**Act 1: every hero has a different first tutorial.** Each of the twenty-five heroes wakes somewhere else, with their own mission, cast,
boss and first memory. The tutorials teach the same basics in a different order, with a skill test built around that hero's first ability.

| Hero | Wakes in | Skill test | Tutorial boss |
|---|---|---|---|
| Kael | Deepline Slums | dart through the bars | Tusk |
| Nyra | Med-Lab Sector 7 | the Husk only she can see | Warden-01 |
| Fenn | The Beast Pens | chain a bolt through the bars | Kennel-Master Holt |
| Brakk | Shaft Nine | smash rubble with a full combo, lob a boulder onto a plate | Foreman Crake |
| Gale | The Vent Stacks | cut a whole line of vent-rats with one Wind Blade | Big Bellows |
| Dyna | The Scrapworks | bounce a grenade through the bars | Gunsmith Korr |
| Isolde | Cryo Vault 9 | aim shards up at drones | Handler Voss |
| Pyra | The Burn Ward | burn down a barricade | Fire Marshal Ilse |
| Ashka | The Core Sump | burn Enforcers out from behind their shields | Chief Stoker Dren |
| Vesper | The Night Ward | get behind shields, stars through the bars | Proctor Hale |
| Orin | Platform Zero | Rift Bolt through the bars | The Conductor |
| Bando | Dockside Nine | punch the lock through the bars | Dockmaster Graft |
| Sen | The Rust Dojo | one Draw through a line of rats | The Whetstone |
| Jax | The Long Bar | shoot drones out of the rafters | Lady Ante |
| Ferra | The Crusher Yard | one Sawback through a line of rats | Yardmaster Slag |
| Mira | The Observation Gallery | Glass Fan through the bars | Chief Observer Lane |
| Noct | The Blank Wing | cut Enforcers down behind their shields | Auditor Crane |
| Aldric | The Proving Hall | smash a barricade, then cleave a line | Drillmaster Hask |
| Vega | Pylon Chamber Six | drag drones together with a Heavy Star | Chief Rigger Tolle |
| Tessa | The Archive | Stopwatch dart through the bars | Archivist Penn |
| Kiri | The Paper Shrine | Paper Star through the bars | Brother Cinder |
| Tarn | Mile Zero | one Step Kick through a line of rats | Ganger Ballast |
| Maren | The Hydro Ward | Brine Lash through the bars | Ward Sister Purl |
| Yara | The Firing Gallery | shoot drones out of the rafters | Rangemaster Keen |
| Brann | The Ice House | Maul a whole line of rats | The Furrier |

After the tutorial a bonus hero walks into the Neon Market (Kael's road) or the Med-Lab admin wing (Nyra's road) and plays the rest of
Act 1 there, with their own lines at the Cartographer, Thessaly and the Act 1 boss, and their own memories at every shard.

**Act 2: The Middle (`js/story-middle.js`).** The world keeps its three layers, but each one goes deeper. Between the Act 1 boss and
Scrapton the two roads now take the long way, each through maps with their own look, enemies and boss:

| Road | Maps | New enemies | Boss |
|---|---|---|---|
| Kael's road climbs the **Middle Deep** (Grist's shaft no longer opens onto the sky) | The Shafts (six decks of ladders), the Waterworks (three drain valves open the bulkheads, then the pump hall), the Fungal Hollows (glowcaps bounce you up a cliff to the Lamplighters' camp, then the spore nest), the Breach | Cable Rats, Shaft Scavengers, Sludge Crawlers, Pump Drones, Sporelings (burst into a stinging spore cloud), Mycelium Brutes | **The Keystone**, Halcyon's seal on the road up: a wall that stands up. The cave roof falls while it fights (watch for shadows) |
| Nyra's road falls through the **Underside** (the Garbage Chute drops her on the decks under Aurelia, not in the Rust Flats) | The Ballast Decks (open gaps, gusts that blow towards the drop), the Cargo Ducts (three fans blow you back; pass while one stalls, its off-switch is past it), the Cargo Drop (cut a pod loose and ride it down through three boarding waves) | Ballast Drones, Hull Wardens, Ballast Wisps, Maintenance Units | **The Gravity Clerk** of the Ballast Office, on the falling pod. His rod switches gravity between normal, LIGHT (you float) and HEAVY (every step drags), called out a second early |

New people: Old Wick (the Shafts' lift-keeper), Mother Lumen and the Lamplighters (they keep the old road lit), and Wren on the radio for
Nyra's road. Missions MD-1 to MD-4 and US-1 to US-3 sit between N1-5 / I1-5 and A2-1; both roads end at the Scrapton bounty board as before.
After the Keystone breaks, the Scrapton hatch goes straight down to the Old Metro again. Saves that were already past Act 1 keep the old
way up (Grist's shaft to Scrapton, the chute to the Rust Flats). The world map shows the Middle Deep and the Underside as one box each.
The act cards are renumbered to match: reaching Scrapton is now "Act 2 complete", the bounty-board road is Act 3, and the Crater card
leads into Convergence. Balance (story-test bots, level 8): the masher loses most fights against both bosses; careful play wins about
9 in 10 against the Keystone (losing ~40% health) and 8 in 10 against the Clerk.

**Act 3 onward: one road for everybody.** The missions are the same whoever you play:
*Dust and Debts* (bounty board, Ash Dunes, the Scrap Baron), *The City Under the Sand* (Buried Meridian, the Excavator),
*What Grows in the Glow* (Glowwild, the Halcyon relay, the Glowmother), *The Glass Sea* (mirror masts, the Lenswright)
and the finale, *Where the Sky Came Down* (the Crater, east of the Glass Sea).

The two middle regions (`js/story-surface.js`) make the Surface bigger:

| Region | Maps | New enemies | Boss |
|---|---|---|---|
| **Buried Meridian**, under the Ash Dunes (BC-1, after the Baron; Marlo's dune skiff runs you back out to his wreck) | The Sinkhole (ledges down into the dark, sand pouring through cracks), Buried Meridian (the old city's station, high street, a collapsed overpass and plaques that tell what it was, then the Halcyon dig) | Sand Burrowers (a mound with eyes until they lunge), Halcyon Dig Crew, Dig Drones | **The Excavator**, a dig rig on tracks. It dives into the sand; a mound follows you, stops and shakes, then erupts under you |
| **The Glass Sea**, between the Glowwild and the Crater (GS-1) | The Glass Sea (fused glass, molten pools, three mirror masts that throw Mirages at you until the lens at the foot of each is smashed), the Lensworks | Glass Crawlers, Lens Drones, Mirages | **The Lenswright**, Halcyon's optics man, running the first test of the trick waiting at Field Post 3. He fights alongside Mirror Images of himself that break at a touch |

The story ties them in: Halcyon is digging out Meridian's Lantern Archive, a vault of the old city's memories, and shipping
them to the relay in the Glowwild; the Glass Sea foreshadows the Crater's illusion. Every hero has their own line for each new
boss. Saves already past these points skip them (the maps are still there to walk through). Balance at the levels players now
arrive at (story-test bots): the masher loses most fights against both bosses, careful play wins every time losing ~31%
(Excavator) and ~48% (Lenswright); the Glowmother answers free hits harder than before, because players reach it higher.

What changes per hero:

- **Conversations.** Marlo, Juniper, the bounty board, every boss and each beat of the Crater get a different line from each hero.
- **Abilities.** Each hero fights with their own kit, and the Act 2 memory unlocks their own traversal ability.
- **One secret each**, which only that hero can wake. Anyone else who pokes at it is told it is not theirs. Esc > Mission shows yours.

  | Hero | Secret | Kind | Where |
  |---|---|---|---|
  | Kael | The Standing Stones Answer | event | Ash Dunes |
  | Fenn | The Pale Alpha | boss | Ash Dunes |
  | Brakk | The Hollow | hidden map | Ash Dunes |
  | Gale | The Wind Remembers | event | Ash Dunes |
  | Dyna | The Last Ashfall Bomb | event | Ash Dunes |
  | Nyra | The Drowned Choir | hidden map | Glowwild |
  | Isolde | The Last Eyrie | event | Glowwild |
  | Pyra | Retrieval Unit 03 | boss | Glowwild |
  | Ashka | The Sleeping Vent | event | Glowwild |
  | Vesper | The Courier's Last Run | event | Glowwild |
  | Orin | The Door You Left | event | Ash Dunes |
  | Bando | The Long Haul | event | Ash Dunes |
  | Sen | The Teacher's Mark | event | Ash Dunes |
  | Jax | Wanted: Six | event | Ash Dunes |
  | Ferra | Old Iron | event | Ash Dunes |
  | Mira | The Girl in the Glass | event | Glowwild |
  | Noct | The Cut Not Yet Made | event | Glowwild |
  | Aldric | The Last Company | event | Glowwild |
  | Vega | Let Them Fall | event | Glowwild |
  | Tessa | One Long Second | event | Glowwild |
  | Kiri | A Thousand and One | event | Ash Dunes |
  | Tarn | The Stone With No Number | event | Ash Dunes |
  | Brann | Her Mark | event | Ash Dunes |
  | Maren | Sweet Water | event | Glowwild |
  | Yara | What the Stone Points At | event | Glowwild |

**The Act 2 finale: the Crater** (`js/story-crater.js`). The road crosses a field of fused glass, a Halcyon field post running
something called the PARALLAX VEIL, and ends on the Crater floor, where someone in Halcyon white is waiting. It is the lead hero of
the other road (Nyra if you are on Kael's road, Kael if you are on Nyra's): the veil shows each of them the other as a Halcyon agent,
so they fight. The fight is the Versus **Rival Duel** (`SW.versus.duel`), with the rival drawn in Halcyon white and named
HALCYON AGENT. The veil does not break here (that is Act 3), but it slips: the white figure flickers to its real face, more
often as it loses health, and the traces it left on the way in are the other hero's element (ice on Kael's road, lightning on Nyra's).

- **Win:** the agent goes down, the hero glimpses the face under the armour, and the duel pays 300 creds and a stat point.
- **Lose** (fall, then give up from the defeat screen; you can also retry on the spot): the agent stands over the hero and does not
  strike. No prize.
- **Either way** the Crater Rift opens, the agent goes up it, and the act ends when the hero steps up to the rift. The save flag
  `crater_duel` holds `'win'` or `'lose'` for Act 3 to read. The duel runs on a copy of the save, so it cannot change it.

**Duel balance.** The rival copies the player's level, upgrades, stats and unlocked moves. On those equal terms the Versus bot
loses to plain button-mashing (9 to 12 wins in 12 for every hero), so the rival gets an edge of its own, set per hero in
`js/story-crater.js` (`FOR`): +18% damage and +50 health per step, 3 to 8 steps for the first ten heroes and 8 to 13 for the legends.
The bot stays on Normal: the Hard bot guards more, attacks less and is easier to mash down. `ST.duelBench()` in `tools/story-test.js`
fights the duel for real with the same two scripted players as the boss bench. Over 24 fights each, at level 10 with four moves:

| | Masher wins | Careful player wins | Careful player's health left |
|---|---|---|---|
| First ten heroes | 2 to 8 of 24 (Nyra 14) | 19 to 23 of 24 | 34 to 60% |
| Legends (favoured on purpose) | 6 to 19 of 24 | 20 to 24 of 24 | 40 to 59% |

A repeat run moves a hero's result by about 4 wins in 24. To retune one hero, change its number of steps in `FOR` and run
`ST.duelBench(['pyra'], 24)`.

The Versus balance table (`V.tune` in `js/versus.js`) does not apply to this duel: for its length both fighters' entries are set
to 1 and put back afterwards, so the duel has one balance table, not two stacked, and a change to the Versus table cannot shift
the duel. `ST.duelBench(heroes, n, { keepTune: true })` measures the duel with the Versus table left on, for comparison.

**Act 3: Convergence, part 1** (`js/story-act3.js`). Follows the Act 3 outline in the design document, with original characters
in every role. Finishing Act 2 now starts it.

- **A3-1 Two Worlds, One Plan.** Back across the Crater, Halcyon is guarding the veil mast at Field Post 3: a fight, then you overload
  it. The veil drops everywhere at once, and the figure on the Crater floor turns out to be the other road's lead hero (Nyra for Kael's
  road, Kael for Nyra's), with a line of their own for each of the 25 heroes. They become your **partner**: press O when the
  awakening bar is not full to call them in (Kael: lightning on up to four enemies; Nyra: a line of frost that freezes). War council
  at Marlo's fire in Scrapton; the Metro Shaft is unbarred for everyone.
- **A3-2 Rally the Deep.** In the Pit Arena, the Bookie calls the Grand Melee: Anvil, the Pit champion, as a boss, then a gauntlet
  of five waves of Deepline's gangs. Win and Deepline follows you; Anvil joins as a second assist (a slam that floors everything
  close; Esc > Assist switches). If you fall in the gauntlet, the Bookie restarts it from the gauntlet, not from Anvil.
- Balance (`ST.act3` plays it through; the numbers below are from scripted fights at level 12 with four moves): against Anvil the
  masher dies nearly every time, the careful player wins losing 29 to 54% (the legends much less); through the gauntlet, starting
  healed, the careful player ends with about 20 to 60% health and the masher sometimes falls.
- **A3-3 Storm the Skylift** (`js/story-skylift.js`, new zone `skylift`, reached by the road door east of Scrapton's town). The army
  gathers at the gate (Marlo, Anvil and your partner talk there); break Halcyon's gate guard, then board the lift. Both ends of the
  platform shut and it climbs while Halcyon drops five boarding parties on you (an altitude bar fills on the right). At the top,
  the engineer's med-kit heals you and **Lord Castellan Vane**, keeper of the Skylift, fights you, with a line for each of the 25
  heroes; beaten, he stands aside. A door at the top leads to the Skyport (where Kael's-road heroes no longer meet the Act 1 boss),
  and consoles ride the lift up and down afterwards.
  Balance (level 13, four moves): on the ride the masher usually falls and the careful player arrives with 15 to 87% health; against
  Vane the masher dies nearly every time and the careful player wins most fights losing 37 to 62%. `ST.skylift(hero)` plays it through.
- **A3-4 The Noble Ring Uprising** (`js/story-noble.js`, new zone `noble`, east of the Skyport). Aurelia's gilded district, where
  every citizen wears a Halcyon control chip (a red light at the temple) and stands where told. Three guarded relay towers run the
  chips: clear each guard, cut the relay, and that block wakes up. With all three down, the Chancery opens and **Prefect Sorrel
  Quist**, keeper of the chips, fights you (a line for each of the 25 heroes). Then **Lord Castellan Vane**, who stood aside at the
  Skylift, turns on Halcyon and joins as a third assist (three gold crescents). Vane takes the design document's defector role.
  Balance (level 14, four moves): the masher usually dies; the careful player wins losing 14 to 70%, about 40% on average.
  `ST.noble(hero)` plays it through.
- **A3-5 The Spire** (`js/story-spire.js`, new zone `spire`, entered through the Chancery door at the east end of the Noble Ring).
  Six floors end to end, each announced as you reach it: the Atrium, the Shard Vault (the harvest ledger shows every stolen memory
  being fed to the core on the Director's authority), Lab 9, **Dr. Ilsa Morrow** (head of Lab 9, mutated by the residue she took;
  the design document's lab chief, as an original character), the Engine Gallery, and the summit, where **Dr. Veyra Kessen**
  fights in the Convergence mech with an escort. Beaten, she hands over the Engine core key and names the Director, who has been
  in the core for a year (a line for each of the 25 heroes when you face her). Balance (level 15, four moves): against Morrow the
  masher dies most fights and the careful player wins losing 40 to 63%. Kessen's mech uses the Act 1 Warden's patterns, which the
  careful test player was written against and dodges almost completely, so how hard she is for a real player is not measured; the
  masher dies about two fights in three. `ST.spire(hero)` plays it through.
- **A3-6 Convergence, and the ending** (`js/story-finale.js`, new zone `enginecore`, down a door at the Spire's summit). The
  Director of Halcyon, **Calder Sayle** (an original character in the design document's villain role), explains the veil: the two
  lead heroes came through the first pulse at its two ends, so together they could reverse it. Three phases back to back: the
  Director; the Director fused with the Engine (a huge beast); and **the Convergence**, his last form. Before phase 3 your partner
  arrives, fights beside you (called in every twelve seconds), brings two healing items, and your ultimate unlocks. Then the
  Engine runs backwards, once: every one of the 25 heroes gets their own homecoming line, the partner says goodbye, and THE END
  card plays. With all 60 minor shards a second card follows, after the credits: a junior researcher restarting a second Engine.
  Balance (level 16, four moves, all three phases, 3 runs each for 6 heroes): the masher dies in phase 1 or 2 nearly every time
  (Nyra's gets through); the careful player wins about 5 runs in 6. `ST.finale(hero, minorShards)` plays it through.
- After the ending, the game stays in free roam; Kessen and Vane wait in the Engine core.

**Adding to it** (all in `js/story.js` and `js/story-world.js`, which extend the game without editing other files):

- A line that differs per hero: `{ s: 'marlo', t: { kael: '...', pyra: '...', K: 'anyone on Kael\'s road', N: 'anyone on Nyra\'s road', _: 'everyone else' } }`.
  A whole conversation for one hero: `D.dialogue['id@fenn'] = [...]`. A line only some heroes get: `h: 'fenn brakk'`.
- A tutorial for a new hero: one entry in `TUT` (zone name, theme, order of beats, enemies, skill test, boss) and one in `TXT` (its words).
- A secret: one entry in `story.secrets`, its dialogue, and a `spot(...)` in the zone. A boss secret adds an arena with `armed`.
- A boss: an entry in `D.enemies` with a `script` of moves (`swings`, `lunge`, `charge`, `slam`, `stomp`, `lob`, `volley`, `summon`).

`tools/story-test.js` is a bot that plays every tutorial and Act 2 as every hero with real inputs, to catch places you could get stuck:
load `tools/harness.js`, then it, and run `ST.all()`. `ST.craterAll()` plays the Crater as every hero, settling the duel as a win
for half of them and a loss for the rest (`ST.crater('pyra', 'lose')` for one).

**Boss balance.** `ST.bench()` in the same file fights every tutorial and Act 2 boss with the two scripted players the original
bosses were tuned against, as the hero and level that actually meets them. Over 8 fights each, after tuning:

| Bosses | Button-masher | Careful player |
|---|---|---|
| Tusk, Warden-01 (the originals, for reference) | dies 3-7 of 8 | never or once; ends 22-50% down |
| The eight first-wave tutorial bosses | dies 2-8 of 8, loses 78-100% of health | dies 0-1 of 8; ends 26-60% down (Holt is easier) |
| The ten legend tutorial bosses (against +50% / +40% heroes) | dies 1-7 of 8, loses 78-100% | never dies; ends 37-56% down (Penn is easier) |
| Scrap Baron, Glowmother, Pale Alpha, Retrieval Unit 03 (first-ten heroes) | dies about half the time | never dies; ends 5-35% down |

A legend walks through the shared Act 2 bosses; that is the point of them. The numbers live in the `tune(...)` tables in
`js/story-world.js` and `js/story-heroes4.js`: `counter` is how hard a boss answers five free hits, the lever that punishes
mashing without hurting a player who guards.

## Cast

The GDD's roles are filled by an **original cast** (Kael, Nyra, Mags, the Cartographer, Tamsin, Wren, Thessaly, Grist, Captain Brandt ...).
No Naruto or Bleach characters, names or sprites are used, and nothing was extracted from the Bleach vs Naruto game files.
The world, story structure, mission layout and systems are the GDD's.

The open-source Bleach vs Naruto engine code was read as a **mechanics reference only** (input scheme, combo-into-skill cancels,
ghost-step escape, air recovery). Those ideas were re-implemented from scratch here; no code or assets were copied.

## Art

- Characters, enemies, tiles, props and effects are generated procedurally (`js/art.js`): a small pixel "rig" paints every
  animation frame onto a sprite sheet. To use hand-made art, replace an entry in `SW.art.sheets` with a sheet that has the same
  frame size and animation names.
- Sheets are painted on demand. At boot a sheet only learns its sizes and frame names; each frame gets its pixels the first time
  it is drawn, and so does its white copy for hit flashes. Once the painted sheets fill 64 MB, those not drawn for ten seconds are
  dropped, and painted again when they are needed. (Painting everything at boot held about 1.2 GB after loading and about 2 GB
  after six Versus fights; now it is about 170 MB and about 350 MB.)
- Code that works with sheets: `art.draw` paints what it needs. To copy one frame, draw from `art.frame(sheet, frame)`. To see
  whether a sheet was replaced, compare `art.ver(sheet)`, not `sheet.img`. To change pixels right after a bake use
  `art.edit(sheet, px)`; for a recoloured copy, `art.derive(sheet, px)`; to look at all pixels, `art.pixels(sheet)`. Reading
  `sheet.img` or `sheet.flash` still works, but it paints the whole sheet and keeps it in memory for good.
- A function that paints a frame (a pose, a weapon shape) should only draw shapes. If it has to draw another canvas, create that
  one with `willReadFrequently: true`: a canvas on the graphics card makes every painted frame wait for the card, and the game
  stutters. Never draw a loaded picture there: with the game opened straight from disk, the browser would then refuse to read
  the shared work canvas back, and no sheet could be painted any more.
- The game canvas itself says `willReadFrequently: false` (`js/game.js`), so that the browser never moves it off the graphics
  card when a test or a recording reads it back.
- Every picture is loaded with `art.picture`, every `list.json` with `art.list` (`js/art.js`): a download that fails is asked for
  again after 1, 3, 9, 27, 81, 243 and 729 seconds, and the picture appears as soon as it has arrived. New pictures should be
  loaded the same way (`art.load(name)` for `assets/bg/<name>.png`).
- Backdrops, title art and the memory illustrations in `assets/bg/` were generated with Higgsfield (Recraft V4.1).
  Full-size originals are in `assets/source/`, the prompts in `tools/higgsfield-backdrops.json`.
  To make more: set `$env:HF_KEY = "<key id>:<key secret>"` and run `tools/higgsfield-generate.ps1`.
  Drop a PNG named after the zone's backdrop into `assets/bg/` and it is picked up with no code change.
- The four Act 3 maps have their own backdrops: `assets/bg/bg_skylift.png`, `bg_noble.png`, `bg_spire.png`, `bg_core.png`
  (prompts in `tools/higgsfield-act3.json`, originals in `assets/source/`). Recraft gives 16:9; `tools/fit-bg.ps1` crops
  `assets/source/bg_*.png` to 2:1 and saves them at 600x300. Each map's theme and darkening are set at the end of
  `js/story-finale.js`; a missing picture leaves the map with its old look.

## Code map

| File | What it holds |
|---|---|
| `js/data.js` | All content as plain data: heroes, abilities, combat frame data, enemies, dialogue, missions, memories, world map |
| `js/zones.js` | Zone layouts, written with a small builder API (tile coordinates, 30 x 17 tiles per screen) |
| `js/core.js` | Input (keyboard + gamepad), synthesised audio and music, pixel font, save storage |
| `js/art.js` | Procedural sprites, tiles, props, backdrop loading |
| `js/world.js` | Zone runtime: collision, rendering, effects, gates, shards, arenas |
| `js/actors.js` | Physics, hit resolution, the player state machine, projectiles |
| `js/enemies.js` | Enemy AI and the boss move scripts |
| `js/data3.js`, `js/heroes3.js` | Second expansion: wind / lava / bomb / ninja heroes, every hero's ultimate sequence, 10-hero select grid |
| `js/versus.js` | Versus mode: PvP and Player vs Bot, the bot's decision loop, the fight HUD |
| `js/data2.js`, `js/elements.js` | Expansion: elemental heroes, summons, status effects, achievements, upgrade shop, hero select |
| `js/ui.js`, `js/game.js` | HUD, menus, dialogue, missions, travel, save/load, main loop |
| `js/world-kit.js` | The world files' shared helpers (SW.world, also SW.story): recolor / scaled sprites, boss tuning, zone patches, the scripted boss SW.Boss2 and its moves |
| `js/world-surface.js` | The Surface: Ash Dunes, the Hollow, Glowwild, the Drowned Choir, the Crater, Buried Meridian (Sinkhole), the Glass Sea and Lensworks; their props, sprites, enemies, bosses, the Crater duel balance (SW.world.crater) and the Scrapton links |
| `js/world-deep.js` | Below Deepline: the Middle Deep (Shafts, Waterworks, Fungal Hollows, Breach) and the Roots (Taproot Stair, Rootways, Heartroot), with the Old Metro links |
| `js/world-sky.js` | Aurelia and the roads up: the Skylift, the Noble Ring, the Spire, the Engine Core (the Director, fused, the Convergence), the Underside and the Tether Fields |
| `js/heroes4.js` | Third expansion: ten more heroes, their abilities, ultimates and special rules (rift guard, long arms, true draw ...), sprites, the 20-hero grid |
| `js/heroes5.js` | Five more heroes (Kiri, Tarn, Maren, Yara, Brann): kits, traits, ultimates, sprites, unlock feats |
| `js/thorn/thorn-core.js`, `js/thorn/<id>.js` | The 18 Thorn King heroes, one file each, and what they share; opened only by the unlock code |
| `js/thorn/thorn-late.js`, `js/thorn/bots.js` | Their entries in the tables of the later layers; their bots' combos and move knowledge (made by a program) |
| `js/lore/screen.js` | Hero Stories: the tabs, the faces, the story pages and the relationship maps |
| `js/lore/heroes.js`, `js/lore/thorn.js`, `js/lore/book.js` | What it shows: the heroes of the first and of the second book (both made by `tools/lore-build.js`), and the first book's chapters |
| `js/world-tutorials.js` | The 23 bonus heroes' home areas (the old tutorial maps): their themes, bosses, cast sprites and maps |
| `js/mods.js` | Cyber mods: material drops, crafting at save points, the Esc > MODS tab and every mod's effect; also the extra pause-tab list (`SW.pauseTabs`) |
| `js/heat.js` | Heat (stars, patrols, the Hunter, vents) and factions (standing, perks, jobs boards, the Esc > FACTIONS tab) |
| `js/daynight.js` | The day/night clock, the night lighting, night Husks, and radiation in the Glowwild and the Crater |
| `js/ledger.js` | The Ember Ledger: the hidden quest, Sable, the test fight, the night market and Ember Heart |
| `js/difficulty.js` | Easy / Medium / Hard / Nightmare, the menus for it, and the easier first bosses |
| `js/moves.js` | Moves update: the S + I skill for every hero, cooldowns, combo linking, the power mode on S + O, and the effects pass |
| `js/world-lang.js` | Spanish and Chinese for the Roots' and Tether Fields' place, enemy and boss names and prompts |
| `tools/lore-build.js`, `tools/lore-test.js` | Make the data of Hero Stories from the books' text; draw every page in three languages and look for flaws |
| `tools/thorn-test.js` | Throws every move of the Thorn King heroes and checks their texts, tables, counters and grabs |
| `tools/harness.js` | Frame-by-frame test driver used to play-test both campaigns |

Adding content is mostly data: a new mission is an entry in `D.missions`, a new enemy an entry in `D.enemies`, a new zone a
`build()` function in `js/zones.js` plus a line in `D.world`.
