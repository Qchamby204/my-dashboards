// Companion order follows the party roster. Each step is [region, place, ask, result].
// Opinion order follows the two choices in requesttext.js.
export const stories=[
 {name:'Caspian',steps:[
  [0,'camp','See who’s been feeding the whole Road camp out of my old soup pot.','A child has scratched a recipe on the lid. Caspian knows that crooked little G.'],
  [1,'rescue','Ask the lost traveller where my girl got off the cart. Her name’s Grett.','Grett rode all the way to the lake. She’s cooking for the boat crews.'],
  [2,'guide','Help me ask Nym for a place at Grett’s table. We parted over a burnt supper.','Nym hands him a bowl with Dad painted on it. Caspian sits down to peel potatoes.']
 ],request:0,opinions:['The cook got to keep the bees? Grett used to eat honey by the fistful.','Bees back in the orchard, eh? Save me a pear for the pot.']},
 {name:'Eira',steps:[
  [0,'scout','Look for a blue kite from the Lookout. My little brother sends one up on my birthday.','Blue silk flutters miles off course. A tiny envelope still hangs from the tail.'],
  [1,'camp','Help me untangle that kite from the guy ropes at the Road camp.','Inside is a drawing of Eira with enormous ears and a request for a picture of the sea.'],
  [3,'guide','Ask Corin for a little blue ink. I’ve never drawn a wave before.','Corin lends a pen. Eira draws a great curling wave with two enormous ears.']
 ],request:4,opinions:['I see why you freed the boat. I’ll keep sending my letters by kite.','You got the winter post moving. Do they take kites, do you think?']},
 {name:'Kora',steps:[
  [1,'vault','Count the pegs below the clock at Small Hours. I’ve been counting them in my sleep.','Eight pegs. Seven brass tags. Kora puts a thumb over the empty one.'],
  [2,'rescue','Ask the lost traveller if the eighth miner ever came north. His tag said Moss.','The traveller produces a dented tag. Moss traded it for passage home.'],
  [0,'guide','Stand by me while I ask Talan who signed for Moss’s last pay.','Moss signed for it himself. Kora runs a finger over his name, then laughs until she cries.']
 ],request:2,opinions:['You got all seven paid. I wish they’d kept their shifts, too.','Seven mouths to feed on a head count. Give Brandt my share.']},
 {name:'Renn',steps:[
  [1,'rescue','Ask the lost traveller for the tune with the missing verse. Don’t say who’s asking.','The fiddler plays two bars. Renn mouths every word of the gap.'],
  [3,'scout','Keep time for me at the Lookout. The wind can have my first attempt.','Renn sings about leaving home. By the last line his hands are steady.'],
  [4,'camp','Find us a seat by the Road camp fire. Somewhere they can hear the words.','A driver sings the missing verse back to him. It’s already travelled further than he has.']
 ],request:3,opinions:['Hearing the fiddler’s name on stage gave me a bit of nerve.','I like that even the boss sings it. Pity nobody knows who wrote it.']},
 {name:'Ysra',steps:[
  [0,'vault','Take a rubbing of the little hammer marks at the Hollow Forge. One might be mine.','Three dots and a crooked star. Ysra’s first attempt, still there beneath the soot.'],
  [1,'guide','Show Sera my star. I need to know why the guild sent my tools back.','Sera turns the paper over. From this side the star is the guild’s sign for a teacher.'],
  [6,'camp','Help me lay out the tools at the Road camp. What if nobody comes?','Five apprentices squeeze onto a bench. Ysra starts them all with a crooked star.']
 ],request:1,opinions:['Hanne’s mother has her name back. Now let’s get those girls admitted.','Six girls carrying the same mark. That’s a fine start for a school.']},
 {name:'Ser Oswin Hale',steps:[
  [2,'scout','Trace the southern road from the Lookout, if you would. I’ve somehow missed a turn.','The short road ends at a boundary stone. Beyond it, sled tracks make a wide detour.'],
  [4,'rescue','Ask the lost traveller which roads count towards a knight’s oath. I’d value a second opinion.','“The ones we use,” says the traveller. Oswin quietly folds his royal map.'],
  [7,'guide','Will you witness an amendment? Miriel keeps the register of vows.','Oswin swears to walk beside anyone afraid to go alone. He offers you his left arm.']
 ],request:8,opinions:['A first ticket ought to mean something. I’ll walk with the old fellow.','A lifetime pass binds the son as well. I hope the girl gets another chance.']},
 {name:'Vesna Thorne',steps:[
  [3,'scout','Check the mud below the Lookout. Nine toes again. Count the heels this time.','Two heels. One bare, one wrapped in bark. Vesna finds a torn strip of her old patrol colours.'],
  [4,'camp','Ask at the Road camp who needed a left boot. Size six.','A scout called Linn left her right boot as payment. Vesna has its twin in her pack.'],
  [5,'guide','Tell Ashra I’ve got Linn’s boot. Leave out how long I’ve carried it.','Linn limps out from behind Ashra. Vesna drops the boot and catches her sister instead.']
 ],request:7,opinions:['The beacon brought the boats in. I’d have hated walking that cliff blind.','Good signal on the cliff. A pack train can’t turn on a copper.']},
 {name:'Korrim Ashfist',steps:[
  [1,'camp','Spread my old map by the Road camp fire. Mind the corner. It’s been on fire once.','Heat brings out a second set of tunnels in his father’s ink. They lead straight under the Rift.'],
  [6,'vault','Knock twice on the stone at the Ember Gate. Dad always knocked back.','Two knocks come back. Then a third. Korrim finds a rolled plan wedged in a loose stone.'],
  [7,'scout','Hold Dad’s plan up to the skyline at the Lookout. See that gap?','The gap fits a little house drawn in Korrim’s childhood hand. Dad kept his first design.']
 ],request:13,opinions:['Nice loud warning up top. Down below I’d keep a palm on the wall.','Glad you left that note under the grate. A miner needs every second.']},
 {name:'Ilmarë',steps:[
  [4,'rescue','Check the lost traveller’s bandage for a blue stitch. I know the hands that sew it.','The stitch is there. The traveller says the old healer’s fingers have begun to shake.'],
  [5,'camp','Help me roll some linen at the Road camp. My teacher will say she has plenty.','There’s a heap of tangled cloth beside the fire. Ilmarë rolls it while her teacher sleeps.'],
  [6,'guide','Ask Bryn for two places on the morning round. One of us will need a chair.','Her teacher sits and talks a young patient through the stitches. Ilmarë lends her steady hands.']
 ],request:12,opinions:['That shelf of salve saved a dozen palms. I’ll find supper somewhere.','A warm meal helps wounds close. Will you stir while I mix the salve?']},
 {name:'Drusk',steps:[
  [2,'vault','Put your ear to the Altar of Snow. Storm says my name wrong. Listen.','Something behind the wind whistles three small notes. Drusk whistles four in answer.'],
  [3,'camp','Hang this cup by the Road camp fire. My mother caught thunder in a cup.','The cup sings the same three notes. Drusk remembers his mother tapping them on his cradle.'],
  [4,'scout','Come to the Lookout. Sing the high bit. Drusk squeaks.','Together you finish the lullaby. The wind goes quiet. For once, Drusk lets it sleep.']
 ],request:5,opinions:['Leather on the bell. Good. Drusk can hear the real one now.','Far shore heard the bell. Wind loves those flags. Tie them tighter.']},
 {name:'Nerine Vale',steps:[
  [3,'vault','Hold this scorched page up to the Dark Lens. Yes, it’s from that library.','A pale list appears. Every borrower carried a book out of the fire.'],
  [4,'rescue','Ask the lost traveller about volume nine. Green binding, rather singed, very overdue.','The traveller has copied the missing pages by hand. There are little camels in the margins.'],
  [7,'guide','Help me return the books to Miriel. You may have to do the apologising.','Nerine manages the apology herself. Miriel gives her a new library card, strictly daylight hours.']
 ],request:6,opinions:['A complete chart! I wish we’d had time to warn the people in the cove.','Only two pilots have the chart? I do hope one made a spare.']},
 {name:'Bramble',steps:[
  [0,'camp','Bramble paws at a scrap of red wool. Follow the scent to the Road camp.','Under a bench lies a tiny red collar. Bramble noses it gently, then looks up the road.'],
  [1,'rescue','Bramble strains towards the lost traveller’s wagon. Check beneath the seat.','A grey muzzle emerges. The old wolf licks both of Bramble’s ears clean.'],
  [5,'scout','Two sets of tracks climb to the Lookout. Follow the wolves up.','The old wolf calls to the pack below. Bramble answers, then settles against your knee.']
 ],request:11,opinions:['Bramble sniffs each iron peg, then circles back to nudge a stray cub along.','Bramble trots past the ribbons, nose down in the cubs’ tracks.']},
 {name:'Wisp',steps:[
  [3,'scout','Wisp keeps throwing a second shadow. Take it to the Lookout, away from the lamps.','The shadow stays behind when Wisp moves. It curls up as if cold.'],
  [6,'camp','Wisp coaxes the shadow towards the Road camp. Make room by the fire.','The shadow uncurls into a tiny flame. Wisp shelters it from the wind.'],
  [7,'vault','Wisp holds the flame out to you. Lift it to the Dawn Mirror.','The little flame flies into the reflected sky. At your wrist, Wisp shines a little warmer.']
 ],request:15,opinions:['Wisp follows the smiths’ borrowed morning from window to window.','Wisp hovers over the sunlit seedlings until the last leaf unfolds.']}
]
