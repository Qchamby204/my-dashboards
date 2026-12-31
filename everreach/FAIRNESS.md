# Combat fairness review

| Level | Class | Kill (s) | DPS | HP healed | HP lost | From potions |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 10 | Warrior | 8.53 | 154 | 4 | 92 | 0 |
| 10 | Paladin | 10.47 | 126 | 82 | 109 | 0 |
| 10 | Hunter | 8.52 | 155 | 16 | 118 | 0 |
| 10 | Rogue | 7.40 | 178 | 29 | 119 | 0 |
| 10 | Mage | 9.32 | 141 | 29 | 131 | 0 |
| 10 | Warlock | 9.86 | 134 | 85 | 136 | 0 |
| 10 | Priest | 9.32 | 141 | 116 | 145 | 0 |
| 10 | Druid | 10.11 | 130 | 89 | 139 | 0 |
| 10 | Shaman | 10.59 | 124 | 23 | 120 | 0 |
| 30 | Warrior | 14.34 | 340 | 104 | 315 | 0 |
| 30 | Paladin | 16.97 | 287 | 337 | 401 | 0 |
| 30 | Hunter | 13.97 | 349 | 205 | 402 | 78 |
| 30 | Rogue | 11.88 | 410 | 104 | 348 | 0 |
| 30 | Mage | 15.37 | 317 | 208 | 402 | 104 |
| 30 | Warlock | 16.15 | 302 | 435 | 502 | 0 |
| 30 | Priest | 16.58 | 294 | 530 | 599 | 0 |
| 30 | Druid | 17.36 | 281 | 446 | 513 | 0 |
| 30 | Shaman | 17.25 | 282 | 149 | 365 | 57 |
| 60 | Warrior | 18.23 | 622 | 306 | 681 | 93 |
| 60 | Paladin | 19.07 | 595 | 782 | 802 | 0 |
| 60 | Hunter | 17.33 | 655 | 459 | 799 | 233 |
| 60 | Rogue | 14.55 | 780 | 279 | 777 | 93 |
| 60 | Mage | 18.94 | 599 | 512 | 891 | 326 |
| 60 | Warlock | 21.11 | 538 | 1012 | 1220 | 0 |
| 60 | Priest | 20.61 | 551 | 1237 | 1300 | 0 |
| 60 | Druid | 20.58 | 551 | 806 | 1087 | 0 |
| 60 | Shaman | 22.38 | 507 | 410 | 792 | 256 |

Each row combines six trials per specialization, for 324 solo fights. Every fight ended in a kill. The full baseline run produced the same results twice. The last column is part of HP healed. All hit point totals are means per fight.

## What the differences mean

- At level 60 the average Rogue finished 7.83 seconds before the average Shaman. The two classes took similar total damage. Shade in particular finished in 13.20 seconds, compared with 24.52 for Tempest.
- Tempest used potions for 513 of its 821 restored HP at level 60. Earthward received much less damage and finished faster. A change to the whole class would benefit both.
- The two slowest level 60 healers, Radiance and Grove, restored 1,548 and 1,080 HP. Both finished every duel. A solo damage comparison cannot establish whether they are effective party healers.
- The gap between Shade and Duelist grew after level 10. Blunting the shared Rogue basic attack would affect both.

## Small changes to try next

These were isolated in-memory trials. The game retains all of its existing numbers. Times are the mean seconds to kill for the affected specialization.

| Change tested separately per spec | Level 10 | Level 30 | Level 60 | Recommendation |
| --- | ---: | ---: | ---: | --- |
| Tempest Spark hit 1.90 → 2.00 | 11.02 → 10.48 | 18.32 → 18.20 | 24.52 → 24.00 | Test this first. It helps at all three levels and preserves Earthward. Check multi-target damage before approval. |
| Shade Nightshade poison per Edge 0.28 → 0.26 | 7.45 → 7.45 | 11.02 → 11.28 | 13.20 → 13.35 | Consider only if longer boss tests confirm the lead. This is a small effect on a short fight. |
| Shade finishing bonus 40% → 35% | 7.45 → 7.45 | 11.02 → 11.12 | 13.20 → 13.20 | Leave unchanged. |
| Shade Twin Cut hit 1.90 → 1.80 | 7.45 → 7.45 | 11.02 → 11.15 | 13.20 → 13.20 | Leave unchanged. |

Keep the other seven classes unchanged for now. Before changing live numbers, repeat with spent talents, movement, multiple enemies, interruptible casts, tier gear and a healer under party pressure. Sample more seeds to separate differences of one or two simulation steps from normal variation.

## Reproduce the baseline

Run `node tests/fairness.mjs` from `everreach/` with Node 24. The script exercises the real targeting, combat suggestions, cooldowns, impacts, defensive rules, summons and automatic attacks in an isolated arena. It disables presentation, storage and passive recovery. Each fight starts at full HP, six metres from a single active beast at the player's level. The beast uses the existing health curve with a 3× health factor and 2× attack force. The target has no elite mechanics. Its health is the same for all heroes at a given level.

All nine slots use same-level rare equipment. The hero has no allocated talent points, tier pieces, consumable enhancements or external party. Standard class pets and summons remain available. The pilot follows the built-in ability suggestions at 0.1 second intervals. The test checks that each fight finishes within 120 seconds. It replays the first Vanguard seed at each level. The single target does not call for interrupts or the level 35 situational skill in the suggestion logic.

- Kill time includes approach and travel time of attacks. DPS divides target health by mean seconds to kill. It includes pet damage and excludes overkill. DPS and kill time therefore measure the same output at a fixed level.
- HP healed counts actual health restored to the hero, including potions. It excludes overhealing and shields. Zero means the pilot restored no HP in this fight.
- HP lost is cumulative damage reaching the hero after mitigation. It includes damage later healed and excludes damage taken by pets. Subtract HP healed to find the ending health deficit.

To reproduce a candidate alone, run the following in a fresh process from `everreach/`. Substitute one of the four settings shown. The process exits without writing any files.

```sh
node --input-type=module <<'JS'
import {kits} from './classes.js'
kits[8][0].s[1].hit = 2.00
// Alternative settings, one per fresh run
// kits[3][0].s[5].dotPer[0] = 0.26
// kits[3][0].base.m.exec = 0.35
// kits[3][0].s[1].hit = 1.80
await import('./tests/fairness.mjs')
JS
```

## Results by specialization

| Level | Class | Spec | Kill (s) | DPS | HP healed | HP lost | From potions |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 10 | Warrior | Vanguard | 9.43 | 140 | 0 | 74 | 0 |
| 10 | Warrior | Ravager | 7.63 | 173 | 8 | 109 | 0 |
| 10 | Paladin | Dawnshield | 11.70 | 113 | 58 | 60 | 0 |
| 10 | Paladin | Justicar | 9.23 | 143 | 107 | 159 | 0 |
| 10 | Hunter | Beastkeeper | 8.08 | 163 | 0 | 102 | 0 |
| 10 | Hunter | Marksman | 8.97 | 147 | 33 | 133 | 0 |
| 10 | Rogue | Shade | 7.45 | 177 | 25 | 119 | 0 |
| 10 | Rogue | Duelist | 7.35 | 179 | 33 | 119 | 0 |
| 10 | Mage | Ember | 9.47 | 139 | 49 | 138 | 0 |
| 10 | Mage | Rime | 9.17 | 144 | 8 | 125 | 0 |
| 10 | Warlock | Binder | 9.43 | 140 | 0 | 102 | 0 |
| 10 | Warlock | Hexer | 10.28 | 128 | 170 | 170 | 0 |
| 10 | Priest | Radiance | 10.70 | 123 | 116 | 170 | 0 |
| 10 | Priest | Dusk | 7.93 | 166 | 116 | 119 | 0 |
| 10 | Druid | Wildheart | 7.87 | 168 | 68 | 119 | 0 |
| 10 | Druid | Grove | 12.35 | 107 | 110 | 159 | 0 |
| 10 | Shaman | Tempest | 11.02 | 120 | 47 | 153 | 0 |
| 10 | Shaman | Earthward | 10.17 | 130 | 0 | 87 | 0 |
| 30 | Warrior | Vanguard | 16.50 | 295 | 104 | 295 | 0 |
| 30 | Warrior | Ravager | 12.18 | 400 | 104 | 336 | 0 |
| 30 | Paladin | Dawnshield | 18.87 | 258 | 201 | 207 | 0 |
| 30 | Paladin | Justicar | 15.07 | 323 | 472 | 595 | 0 |
| 30 | Hunter | Beastkeeper | 12.08 | 403 | 149 | 323 | 0 |
| 30 | Hunter | Marksman | 15.85 | 307 | 260 | 481 | 156 |
| 30 | Rogue | Shade | 11.02 | 442 | 104 | 317 | 0 |
| 30 | Rogue | Duelist | 12.73 | 383 | 104 | 380 | 0 |
| 30 | Mage | Ember | 15.92 | 306 | 312 | 469 | 208 |
| 30 | Mage | Rime | 14.83 | 328 | 104 | 336 | 0 |
| 30 | Warlock | Binder | 14.93 | 326 | 292 | 371 | 0 |
| 30 | Warlock | Hexer | 17.37 | 281 | 578 | 633 | 0 |
| 30 | Priest | Radiance | 20.42 | 239 | 643 | 773 | 0 |
| 30 | Priest | Dusk | 12.73 | 383 | 418 | 426 | 0 |
| 30 | Druid | Wildheart | 13.23 | 368 | 304 | 355 | 0 |
| 30 | Druid | Grove | 21.48 | 227 | 589 | 671 | 0 |
| 30 | Shaman | Tempest | 18.32 | 266 | 262 | 506 | 115 |
| 30 | Shaman | Earthward | 16.18 | 301 | 36 | 224 | 0 |
| 60 | Warrior | Vanguard | 20.48 | 554 | 186 | 502 | 0 |
| 60 | Warrior | Ravager | 15.98 | 710 | 426 | 860 | 186 |
| 60 | Paladin | Dawnshield | 19.77 | 574 | 329 | 341 | 0 |
| 60 | Paladin | Justicar | 18.37 | 618 | 1236 | 1264 | 0 |
| 60 | Hunter | Beastkeeper | 15.72 | 722 | 266 | 555 | 0 |
| 60 | Hunter | Marksman | 18.95 | 599 | 652 | 1043 | 466 |
| 60 | Rogue | Shade | 13.20 | 860 | 186 | 677 | 0 |
| 60 | Rogue | Duelist | 15.90 | 714 | 372 | 876 | 186 |
| 60 | Mage | Ember | 17.98 | 631 | 652 | 1016 | 466 |
| 60 | Mage | Rime | 19.90 | 570 | 372 | 766 | 186 |
| 60 | Warlock | Binder | 19.88 | 571 | 666 | 955 | 0 |
| 60 | Warlock | Hexer | 22.33 | 508 | 1357 | 1485 | 0 |
| 60 | Priest | Radiance | 24.53 | 462 | 1548 | 1640 | 0 |
| 60 | Priest | Dusk | 16.68 | 680 | 927 | 960 | 0 |
| 60 | Druid | Wildheart | 17.50 | 648 | 532 | 910 | 0 |
| 60 | Druid | Grove | 23.67 | 479 | 1080 | 1264 | 0 |
| 60 | Shaman | Tempest | 24.52 | 463 | 821 | 1219 | 513 |
| 60 | Shaman | Earthward | 20.25 | 560 | 0 | 365 | 0 |
