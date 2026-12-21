# Context.exe

Run `npm start` with Node.js 22 or newer, then open [Context.exe](http://127.0.0.1:4173/). No package installation is needed. Choose **New game** to create your character or **Continue** to load the save for this browser and address. [Server setup](SERVER.md) covers optional live dialogue and what it sends to the provider.

## Exploring Kirisame

Click or tap a person to approach them. The player follows a moving neighbor until they meet. You can also click the street or a building, or use the keyboard.

| Key | Action |
| --- | --- |
| WASD or arrows | Walk |
| E or Space | Interact or open room actions |
| M | Travel around the square |
| J | Open the journal |
| T | Wait or sleep |
| Esc | Open settings or back out of a menu |

In the journal, **People** opens the portrait gallery. Select any of the ten characters to inspect all fifteen expressions. **Today → Take a moment** shows the player's reaction to recent events. **Side trips** lists the five story locations outside the square. The listed date is the last day a building is open. Menus and conversations pause the clock. Adjust dialogue pace and music volume under **Settings**.

## People and favors

- **Friends:** at bond 60, each neighbor starts helping in their own way. The journal's **People** tab shows who is helping.
- **Gifts:** Kumo 24 (through day 5) and the night market (after 18:00) sell small gifts for ¥40. Everyone has a favorite. One gift every three days each.
- **Requests:** from day 2, a neighbor hopes for something new every second day. **Journal → Today** shows who, what and by when.
- **Promises:** meet Sophia at least an hour after promising and before 22:00 for extra bond. Missing it costs bond and trust.
- **Suspicion:** time together, gifts and kept promises lower it. A lie raises it by 10 but covers that person until the next morning.
- **Fading days:** a memory you have collected helps Sophia recognize you sooner.
- **A refusal:** give Sophia the chip to keep and rebuild the bond to 65. She can then choose to bring it back.

## The first layer

1. Buy the ¥100 memory board from **Journal → Side trips → Kumo 24** through day 5. Later, you can order a replacement at the workbench for ¥250.
2. Study with Sophia to practice a topic. Skipping study for the week raises the quiz difficulty.
3. Go to **Map → Your house → Workbench → Train layer**. Each answer bonds one of ten contacts. Easy mode gives immediate feedback. Hard mode tests the contacts at the final scan. Three or more mistakes roll back that session. Previously sealed layers stay intact.

The game saves between questions. Use **Settings → Save and return to title** outside a quiz to leave the game. Run `npm run check` for syntax checks and `npm test` for the automated test suite. The practice bank still needs the author's content review.

## Previews

[Neighborhood walk, silent](previews/neighborhood.mp4) · [Workbench playthrough with sound](previews/workbench.mp4) · [Indoor music sampler](previews/indoor-score.mp3)

[Portrait gallery](previews/portraits.png) · [River scene](previews/bridge.png) · [Record shop](previews/record-shop.png) · [Sophia’s cat](previews/cat.png) · [Town square](previews/neighborhood.png)

The clips use separate test saves. The music sampler plays the room, arcade and workshop arrangements in that order. Week three's tape effect applies to these original arrangements. The supplied Dofus theme plays at its original speed outdoors and on the menu. It is included with permission.
