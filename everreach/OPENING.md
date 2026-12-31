# First 20 minutes

The public build was checked with a separate level 1 Vanguard Warrior in desktop Chrome through the first kill and shoulder offer. The branch test starts a new Classic Warrior with an 844 × 390 landscape layout in the Node game harness. It uses 0.1 second steps, skips the cinematic, walks to objectives without teleporting, gives each dialogue line three seconds and each clue four seconds, and selects the objective in interaction range. The pilot uses combat suggestions, the cellar door route and a matched party, then hunts in Sunvale with field companions.

## Friction and changes

| Moment | Problem observed in play or found in the code | Change |
| --- | --- | --- |
| Set out | A previous hero’s objective briefly remained on screen. | Refresh the HUD when the scene ends. |
| First 19 metres | The first message repeated the quest. The camera lesson could delay targeting on a straight road. | Explain automatic approach. Show movement before targeting. Save camera guidance for the trail. |
| First attack | The skill lesson did not name the action. | Name the current class skill and keep keyboard instructions separate. |
| Gate fight | Examine appeared at the cart before the clue could be taken. Gathering markers also competed with the fight. | Hide locked trail clues and suppress gathering prompts during the opening fight. |
| First kill | The upgrade could arrive mid-fight and expire during action. | Extend the first offer to 18 seconds. Pause its presentation while a wolf is targeted and give at least eight seconds afterwards. |
| Tracking | The marker disappeared at 9 m. Use starts at 4.8 m. | Keep the marker through the approach. Refresh the interaction before choosing the lesson. |
| Clues | The objective described tracks without naming the object. | Identify the next available clue by name and show the count. |
| Courier | Completing another task could consume the conversation tap. | Let the story start on the same tap when Talan is ready. |
| Detours | Overlapping optional routes could hide the story. | A Menu action returns to the courier without discarding answers or earned progress. |
| After the cellar | The player could finish at level 4 with no clear level goal. | Point to bounties and field companions, keep the level 7 keeper hunt and mark the road to Copperwood at level 8. |
| Short landscape displays | Several contextual controls depended on label height. | Give Use and the new menu controls at least 48 CSS pixels of height. |

## Scripted checkpoints

| Milestone | Active time |
| --- | ---: |
| First shoulder upgrade | 5.8 s |
| Gate clear | 17.6 s |
| Cart, satchel, claw marks | 18.4, 25.5 and 31.5 s |
| Talan | 36.8 s |
| Cellar party | 56.1 s |
| Cellar clear at level 4 | 144.6 s |
| Level 8 | 832.0 s |
| End of run | 1,200 s, 202 kills, 24 quick equips, 0 revivals |

The cellar boss took 64 seconds. The pilot knows the route, responds quickly and stays to hunt after reaching level 8. These results check progression and dead ends. They cannot establish a typical player's pace. The XP curve, rewards, encounter damage and gear interface are unchanged.

## Limits

Run the opening and opening-play scripts alongside the adventure, guide and mobile checks. The automated run bypasses rendering, HUD layout and browser storage. The live check used the published version. The branch still needs touch, safe area, readability, interruption and frame pacing checks in landscape Safari and Android Chrome on hardware.
