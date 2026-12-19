# Hidden places — settlement and chamber expansion
Eight island-specific workshops introduce local residents and give the player an old key after checking two workstations. Hidden vaults sit beside the existing third Living Islands landmark. Both entries require physical approach from the overworld; the journal provides walking shortcuts to the landmark, not teleportation. The modal has a seven-by-five walkable floor, shortest-path tap navigation, directional movement and push rules, and matching protagonist/companion/NPC artwork. Escape or Return outside leaves the original world position intact. Workstation and key flags, rewards and keepsake discoveries persist; partial vault puzzle state resets on exit so it is always possible to retry.

| Island | Workshop | Hidden area | Mechanism |
|---|---|---|---|
| Bellhaven | Blossom Atelier | Root Cellar | Ordered seals |
| Coral Key | Pearl Guild | Tidal Cistern | Linked valves |
| Cinder Cay | Copper Foundry | Pressure Vault | Two gated passages |
| Fernwild | Bookbough Conservatory | Root Crypt | Ordered seals |
| Voltridge | Storm Workshop | Turbine Bunker | Push two capacitors onto plates |
| Snowcap | Snowglass Lodge | Aurora Crypt | Linked lenses |
| Gloam Isle | Lantern Atelier | Mirror Crypt | Push two reflectors into mounts |
| Sunspire | Saffron Exchange | Solar Vault | Two gated passages |

Rewards: one unique keepsake per vault recorded in the Hidden places journal, 60–200 coins, two Prism crystals, one Moon nectar and +2 companion bond; no story crest or caught wildling is granted. No repeated payout.

## Illustrated assets
Built-in ImageGen, using the existing Wildfront mobile overworld as a style reference. Eight paired room sheets were prompted to produce two equal stacked high-angle landscape paintings, unobstructed textured floor over lower 65%, richly illustrated back wall, no characters, words or UI. Top room follows the regional settlement theme; lower room follows the corresponding hidden crypt or vault. Regional motifs: blossom and cream limestone; shell and coral; copper and volcanic basalt; oak roots and green glass; brass coils and stormglass; timber and ice; violet lanterns and moonstone; sandstone and saffron. The separate transparent nine-object atlas was prompted for a brass lever, valve wheel, bronze docking plate, glowing capacitor, carved stone pillar, treasure chest, ledger lectern, workbench, and amber-jewel floor seal, with common perspective, silhouette and baseline. Each room and prop was cropped and packed as a separate WebP using pack-enclaves.py. The published asset paths are enclaves/0-0.webp through enclaves/7-1.webp and enclaves/prop-*.webp in the content-addressed art/enclaves-*.zip packs.

## Verification
Run node tests/enclaves.cjs from wildsong. The scenario checks all eight key quests, puzzle completion (including BFS solutions for both push puzzles), inaccessible gated areas, physical entry rules, no repeat payout, save/reload and unchanged overworld.
