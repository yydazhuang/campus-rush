// Story order follows the original campuses. Each cast member keeps both
// choices, props, outcomes and replies to the preceding student's choices.
import {branchA} from '../branch-a.js'
import {branchB} from '../branch-b.js'
import {endings} from '../branch-endings.js'

const english=[
// 0
`Whose Wheels Come First?|The cycling club and work-study crew once ran a free repair stand south of Zijing Field.
Cycling veteran with quick hands and a blunt tongue|Wudaokou Hall really does fix bikes! Training starts at dawn, the model cart has a flat too, and I've got one toolkit.
Hook up the team's pump first|Bike pump|Three lead bikes back on the road! Someone will have to carry the model.
Sort three kits by job|Patch kit|Practice starts ten minutes late. The cart made its delivery.
Since our faces hit the paper, the line's wrapped around us twice. I haven't had a sip of water.|That pickup map works. First time I've finished lunch sitting down.
First-year architect, stickler for detail|My arch won't fit through the newsroom door. I want the hall for my exhibit, but they're taking graduation photos there.
Roll the arch into the hall|Model arch|You can see the curve from either end! The reporter wants to know where the graduates go.
Take the side door past the photo spot|Side entrance|You only get the side view, but the arch frames the whole class.
We carried it so far the sweat warped the base. See that extra curve?|Smooth ride. Even the paper dove on top stayed put.
Reporter chasing the front page|I've got half a page. Big photo of the bike crew, or room for a pickup map?
Catch the crew in action|Front-page photo|Front-page material! Everyone in the building will want a tune-up tomorrow.
Draw a bike pickup sign|Pickup map|Half the photo, but at least the new kids can find their bikes.
The arch blocked the hall. The graduates had to pose in single file.|The arch made a great frame. The guy on tiptoe even asked for the negative.
The team left early. Four people lugged the model. Next morning, front-page readers lined up outside the bike shed.|The paper made the rounds at the shed. Two penciled lines on the back now said who to ask for a loaner.|The model cart slipped past the photo shoot. Even the club president used the tiny map to find a bike.`,
// 1
`One Cap, Two Heads|Students at Wushan designed graduation outfits with traditional cloud collars and flower-trimmed caps.
Fashion student and perfectionist|One flower cap left. I want to embroider the whole rim. Ami wants to toss it and fears she'll catch one lonely petal.
Stitch the full design|Kapok trim|Last petal in place. No tossing! It's in the loan agreement.
Make three removable sprays|Clip-on flowers|Smaller blooms, but three people get a turn. Unclip before tossing!
Since the size chart ran, everyone wants to know if I can turn a cloud collar into a bib.|Thank goodness someone labeled the samples. I nearly gave away my hand-sewn original.
Class rep with a thousand ideas|Ten minutes left at the arch. I want a class cap toss. Akuan's still tracking down the interns.
Catch the whole class midair|Cap toss|Look at that perfect arc! Where will Akuan put the missing names?
Ask Akuan to save spots for late arrivals|Retake list|My arms ache from holding that pose. At least the retake filled every row.
Can't toss the caps? Toss the empty boxes. Make it look real.|I had no idea how light that cap was until I took the flowers off.
Yearbook editor who counts everyone in|Half a page free. I've got everyone's gown measurements. Zanzi wants to show the sample she spent six months sewing.
Plot every size anonymously|Class size chart|Fifty-seven dots, fifty-seven people. The sample photo stays on my laptop.
Clear space for the sample case|Cloud collar|One row of charts gone, and there's room for Zanzi's sample with its hand-stitched name tag.
Three gaps in the photo. Time to dig through last year's negatives.|She rounded up the interns. Finally, every name has a face.
The embroidered rim stole the show. Latecomers had to point to tiny dots to find themselves in the yearbook.|The class found fabric flowers under the cap box lining. Late arrivals sewed them onto the yearbook spine.|Three people shared the flowers. Everyone made the retake. The crooked name tag is right there in the yearbook.`,
// 2
`The Crew's Last Table|Students lined up for the campus night market's outdoor grills and indoor stir-fries.
Civil engineer who's measured every table|Night market's open. Send in the crew! Six more fit if we tuck every table under the awning. Where does the food cart go?
Slide the last two tables under cover|Folding table|Six roommates together at last. The cart has to go the long way.
Leave two stops for the cart|Serving lane|Two fewer seats, but the grilled fish came straight through.
You turned supper into a history seminar. I waited outside for a table the whole time.|That overhead shot helped me spot an empty table behind the plants.
Food stall helper tired of “Where's my order?”|Last cart of cold drinks. The line outside or the graduates recording oral histories indoors?
Give each outdoor stop a crate|Cold drinks|Nobody's yelling about the heat. The interview crew might need a voice break.
Run water to the interview table|Water hose|They talked till the fish went cold. Outside, everyone's asking where the water is.
Half the ice had melted by the time we circled around.|Great lane. The fish was still sizzling at the table.
Oral historian who takes it slow|Why does everyone queue here? Should I sit and listen or draw Jiangchi a seating plan first?
Hear stories over pork chop noodles|Supper interview|Three generations argued over the original recipe. There went two hours and a whole table.
Photograph the tables from upstairs|Vacancy panorama|I missed the end of that senior's story, but every empty table is in focus.
No water inside. My interviewee laughed till he started coughing.|With refills, they even told me the first night market's secret password.
Six roommates chatted under the awning for two hours. By the last delivery, the interview notes had a ring of cup stains.|Someone logged the wait times on a tablecloth. Next day's civil engineering class used it to study foot traffic.|The fish came hot, the drinks kept flowing, and a photo reached the back of the line. New arrivals went straight to vacant seats.`,
// 3
`Half an Hour of Blossom Light|Crabapple Day visitors sketched beneath the trees and posed for pictures in historical dress.
Sketch club president chasing the light|That sunbeam hits the blossoms just right. The hanfu models say their skirts need it too.
Reflect the light onto the paper|Board mirror|The colors are perfect. The skirts will have to be silhouettes.
Take a reference shot and share the shade|Blossom study|I'll paint from the photo. Petals fell just as they unfurled their skirts.
Captions everywhere. My sketch got the back of the door.|That wall you saved faces the tree. A very short trip for a wet painting.
Hanfu model who's shy on camera|I brought three Tang-style outfits. I'd love a private shoot behind the screen. The museum crew needs it for old paintings.
Make a private photo corner|Folding screen|First time I've looked straight at the camera. The museum crew needs a new way to hang art.
Split accessories across three photo spots|Accessory case|No solo shot, but the screen was back in time.
The drawing board took all the light. Time for a new profile pose.|Lovely shade. You can even see the beads on my hairpin.
Museum volunteer who checks every detail|I've prepared six notes on historical dress. Danqing wants some wall space for today's paintings.
Verify all six captions|Costume album|Every inch covered. By caption three, people remembered they'd come for flowers.
Shrink the sign to a blossom marker|Crabapple marker|One line left. Now I get to tell people the rest myself. Sketch club gets the wall.
No screen yet. I'm using two chairs as easels.|The screen's back. That painted hairpin really does look like hers.
The blossoms were exact, the skirts mere silhouettes. Captions filled the gallery and the sketch hung behind the door.|Someone folded a blossom sketch into a round fan and clipped it to a clothes rack. The next group mistook it for a period prop.|Sharing the shade caught petals in flight. The screen held the old paintings, and fresh crabapples dried all along the next wall.`,
// 4
`Dorm News Tonight|Graduation shows have spoofed everyday life in news bulletins and featured readings by several generations of students and teachers.
News anchor with a punchline for everything|My last story spoofs a teacher who runs over. One more minute and four generations of readers only get to read the title.
Light the encore captions|One More Minute|Three shouts of “Class dismissed!” Backstage, the lead reader handed me a heavily crossed-out script.
Hand off to the reader|Cue card|I swallowed the last joke. Four voices finally came together.
Everyone's yelling my nickname on tape. That joke's moving to the credits.|You saved the outtakes just for me. Now I can really let loose.
Lead reader, always on time|Four generations share one mic. My roommate in back wants a live recording for everyone who missed it.
Wire the stage alone|Shared mic|Every word captured. Not a peep from the audience.
Cue the crowd for one line|Reading cue|A messy finish, but even the back row joined in.
Knew he'd run over. My script fits on a sticky note now.|He handed off on time? I didn't even need my speed-reading version.
Nostalgic dorm sound engineer|My roommates want the show as an alarm for 8 a.m. class. Qiaomai's embarrassing outtakes are for our ears only.
Nap to the dorm cut|Dorm alarm|Three shouts of “Class dismissed!” woke me. Dorm use only. He'd better get up tomorrow.
Return the original outtakes|Private tape|Fewer laughs in the official cut. He decides who hears the rest.
No back row on tape. My roommate dubbed a line into a pillow.|That last chorus is so loud our alarm barely needs volume.
The bulletin ran over, the reading shrank and the back row went unheard. The whole dorm woke to “Class dismissed!”|After the show, a roommate stuck a note on the alarm. “Please keep tomorrow's first bulletin short.”|A timely handoff let the back row join in. The outtakes stayed in the dorm. Hundreds of voices made the official cut.`,
// 5
`Return of the Green Gown|First-years don green gowns together at induction. Some attend by livestream from other rooms.
First-year who loves a ceremony|Fifteen minutes left on my green gown rental. I want to recreate that first fitting. Xiaowen needs the last gown.
Shoot a sunset portrait|Gown portrait|Red brick and green go beautifully. By the time I got back, the line stretched outside.
Run two stops to return it|Gown bag|Missed the photo. Xiaowen saved me a return slip with a thank-you note.
The screen only showed the stage. I found myself reflected in the glass.|When the camera reached me I panicked and missed two buttons.
Meticulous gown clerk|These gowns need sorting by size. The livestream crew wants my racks to hold up the screen. Thoughts?
Sort racks into three sizes|Rolling rack|The line's moving! They've only got one pole for the screen.
Lend the crew an empty rack|Screen support|I'm keeping sizes in my head. At least the picture's wrinkle-free.
The late return was our last small. Everyone waiting knows me by name now.|The bag notes were clearer than the bookings. Sorting was easy.
Camera-shy stream assistant|I watched the whole ceremony next door. Can't remember a single first-year face. Who gets the camera this time?
Focus the stage projector|Stage projection|Every speech crystal clear. Nobody wearing a gown in sight.
Connect the opt-in student camera|Second camera|I missed the curtain call. Someone spotted themselves instantly in the replay.
The screen hangs like a scarf. I'm squeezing the subtitles into the middle.|We got the rack! The screen's as smooth as a pressed gown.
A gorgeous portrait against brick. Aching legs in the rental line. On the replay, the first-years were a sea of green.|The return slips became a booklet. On the cover, a green gown with wildly uneven sleeves.|The small gown made the next ceremony. The screen hung flat. Pause the replay and count two mismatched buttons.`,
// 6
`Who Picks the Last Song?|A student magazine's orientation quiz featured the tradition of farewell singalongs in the square.
Sentimental choir senior|One song left. My solo took four years to perfect. Should my computer-fixing roommate get a turn at lead vocals?
Plug in the solo track|Solo channel|Nailed those high notes. He held his guitar till the crowd went home.
Run the mic to my roommate|Lead mic|I sang harmony. First time he dared stand out front.
A whole wall of song requests. Why cover my graduation photo?|When the light hit our photo, I realized I still have my first-year haircut.
Guitarist who blanks mid-sentence|Practiced half the night. I need sleep, but the request booth needs the autograph book right now.
Rest your voice with a nap|Sleep mask|Made it through the chorus. The autograph book's still by my bed.
Collect signatures in two halls|Autograph book|I'm out of breath. Even the interns away on placement sent little deer doodles.
Maybe it's good I didn't sing. I nearly sang “a spoonful of sea” for our school name.|When he handed me the mic, my pick fell right into the guitar.
Request editor who collects handwriting|One wall left for request slips. Letao promised his roommate they'd recreate their first-year photo there.
Build a handwritten playlist|Request wall|All those private notes to roommates are out. The singers need another backdrop.
Recreate the old photo's light|Old photo lighting|Half a wall of requests. Two friends back in their places from four years ago.
No autograph book. I'm cutting napkins into message cards.|I traced the little deer on the back of the menu.
The solo and the overnight guitar practice paid off. The request wall left no room for a photo. Maybe another day.|After the square emptied, two roommates borrowed a pen. They wrote the same song on opposite sides of one slip.|A shared mic gave them harmony. In the graduation photo they stood in the same spots as four years ago, a guitar between them.`,
// 7
`Out of Meal Tickets|A hiking diary recalls arriving in the rain at the so-called Seventh Canteen after the last ticket was gone.
Hike leader whose mouth outruns his legs|No Seventh Canteen tickets anywhere in my pack. One lap to a record. The rookies look ready to eat the map.
Finish the lap with me|Hike timer|New record! The back of the pack is already studying roadside menus.
Divide snacks by team|Ration bag|Down three places. Nobody's asking if the relay signs are edible anymore.
They drew noodles at the finish. Every applicant wants to know if meals are included.|You left me an out. Today's perfect for that rainy-day shortcut.
New logistics helper with a loud stomach|I want fish noodles with pickled greens. Our mapmaker's still out there. The stall's closing.
Eat the hot noodles now|Pickled greens noodles|Finally full. Only an empty bowl left when she got back.
Roll her takeout to the warmer|Takeout crate|Cold rice for me, hot soup for her.
I'd never have caught the leader if he hadn't stopped to photograph the timer.|Those two biscuits gave me the strength to find a real canteen.
Map club senior, gifted at getting lost|I'd draw a food trail. Our leader wants a rainy-day return route two kilometers shorter.
Check opening hours along the trail|Food journal|Headline ready. “Even the Seventh Canteen takes days off.” Our leader's quit catering.
Mark both turnarounds|Rain shortcut|No room for my favorite noodle shop. Follow the arrows to skip a hill in the rain.
That empty bowl convinced me. Closing time goes dead center next time.|Hot soup from the crate saved my hands. I can hold a pen again.
The leader broke the record. The noodles vanished. On the new food map, closing times outshone the mountain names.|An empty bowl on the map's folded corner became the team's signal to count heads and biscuits.|The arrows bypassed the long hill. Biscuits for everyone. Under the awning, a student with hot soup drew the last stretch.`,
// 8
`Can Robots Take a Bow?|Student robotics and smart car teams offered hands-on demos at the anniversary innovation show.
Fiercely competitive robotics captain|Our South Lake Tech robot debuts tomorrow. It walks straight. Teaching it to bow would eat up test drives.
Wire the bow controls|Curtain-call joint|A host couldn't bow better. I used every minute of Xiaoman's practice.
Share three test drives equally|Driving slots|I'll bow for it. Three rookies get the controls.
The closing photo only caught wheels. The judges thought we'd built a vacuum.|Those lights brought out every detail of its bow tie.
Rookie driver, fearless until braking|I want first in the obstacle race. Moving the photo club's marker crates would save a huge detour.
Push both crates aside|Marker crates|Five seconds faster! The photographer's lost the focus marks.
Collect two flags around the crates|Detour flags|Three seconds behind the captain, but what a beautiful curve.
Thanks for teaching it to bow. It can finish a show and I still can't stop.|Two minutes driving taught me more than half a day watching.
Sports photographer who roots for underdogs|One poster shot. I want tires crossing the line. The captain wants the whole robot.
Shoot the wheels from below|Wheel shot|Even the tread's sharp. The captain asked if our robot needs a top half.
Light the whole stand|Booth lights|The sprint's a blur, the bow tie perfectly sharp.
The focus mark moved. One of my shoes is filling in.|Thanks to Xiaoman's detour the car turned right in front of my lens.
The robot bowed. The car gained five seconds. At the unveiling, everyone hunted for a bow tie in a photo of a tire.|The team chalked the curve on the floor. Hit it just right, they say, and you get center spot in the next team photo.|Rookies took turns steering past two flags. Under bright lights the captain bowed for the robot in its little bow tie.`,
// 9
`First Lap on Ice|Winter footage from Weiming Lake shows beginners sharing the rink with seasoned figure skaters.
Math rookie terrified of looking silly|I fell into a figure eight. I'd crop the photo into a personal triumph, but I'd cut out my coach.
Frame my one steady second|Solo portrait|Posted! Everyone thinks I'm self-taught. Even her gloves missed the cut.
Give both pairs matching patterns|Matching gloves|Even flat on the ice we're partners. She says we can look silly together.
My fall's dead center on the story wall. Those feet definitely aren't collinear.|That senior's figure-eight diagram made it look so easy I finally tried.
Skating coach who lives to train|One dry-land lap before I go. A graduating skater's waiting for help with the vintage skate rack.
Finish an endurance lap|Training loop|Great time! The rack's still in the corner and he's stamping his feet.
Move the rack back|Vintage skate rack|One lap less. He cleared a whole row for beginners.
A week of coaching and I'm half a sleeve at the edge.|Since those gloves appeared I've had twice the requests for lessons.
Senior who never signs a diary entry|I'm making a memoir of wipeouts. Chuqi wants our photocopy quota for a beginner's route map.
Research a rink retrospective|Rink archives|Filed! Chuqi's fall made the cover. Please don't show his roommates yet.
Plan Chuqi's two-stop practice run|Figure-eight map|Fewer pages of photos. More rookies finishing a lap.
No rack. I've spent hours holding two pairs of old skates.|That empty row fits four years of memories with my roommate.
The solo shot missed the coach, who got every lap in. The memoir cover caught the very fall the skater tried to hide.|Two gloves appeared on the changing room board. “Claim your partner in falling here.”|The matching gloves went on the rack. Next sunny day a rookie followed the figure eight to a coach.`,
// 10
`Extra Credit at Horseshoe Lake|Balitai held admissions consultations and its lotus festival the same day. Many families went straight to the lake.
Admissions guide with perfect recall|Qilitai says we only recite poems. Just as I had a comeback, a junior needed hands for a lotus experiment.
Cover two advice booths|Admissions guide|Every arts and science option explained. His arms ache from holding an empty display.
Let the junior speak first|Speaker baton|I skipped two sections. He gave parents curious about chemistry a lotus observation card.
Only a corner of our booth made the photo. Everyone followed the giant lotus to the lake.|You fixed the sign. Visitors can finally find me.
Chemistry guide fascinated by droplets|Water beads like glass on lotus leaves. I need a reflector to magnify them. An older photographer wants it back.
Direct light onto a droplet|Lotus projection|Everyone saw the drop. Our photographer missed the evening sun.
Share mirrors across three groups|Pocket mirrors|Smaller drop on screen. Someone finally returned the borrowed mirror.
Where's that mic? I've just explained water repellency to empty chairs.|One parent asked so much about droplets I never used my script.
Volunteer photographer with a macro lens|Grandpa wants one memory of summer on Horseshoe Lake. I'd fill the frame with blooms. Hemiao wants the booth visible.
Fill the frame with lotuses|Summer blooms|Grandpa wants it as wallpaper. Good luck spotting the booth.
Light the booth sign|Lakeside beacon|A glowing sign in the shot. Grandpa says he'll follow it back next year.
Sunset by the time the reflector came back. Grandpa likes twilight too.|Just in time! Grandpa taught me a trick for lighting flowers.
Half the street came to see a droplet. The booth disappeared from the picture. Parents asked where to enroll their flowers.|A guide wrote the toughest questions on a paper fan. One face held lotus leaves, the other a course list.|A parent stopped by the glowing booth and handed a child the magnifier. Both lotuses and sign made the photo.`,
// 11
`The Secret of the Maze Tiles|A student essay recalls getting lost on the hillside and racing across the geometric tiles of Million Avenue.
Directionally challenged but determined first-year|I mistook the tile patterns for looping arrows. Third trip back to Unity Pavilion. My roommate's waiting for directions.
Run a practice loop|Route timer|I know it blindfolded. My roommate says class is nearly over.
Arrange a library meetup|Meetup message|Admitting I'm lost beats running another lap. She's coming to get me.
The artist drew every tile alike. I thought the map froze.|I see your glowing exit! Same tiles, very different ways out.
College roommate with a minute-by-minute planner|One page of notes missing. The illustrators need me to borrow a pattern book. Only time for one before closing.
Finish the class notes|Class notes|Homework ready for tomorrow. The illustrators can count tiles by the road tonight.
Share the book with three teams|Meander patterns|One page short. All three teams got their designs.
I saved a seat all class. Shizai never even saw the room.|Got the message. Rescued him by the book drop.
Illustrator obsessed with dense patterns|Last page of our hill campus journal. Wall-to-wall patterns or a way out for Shizai?
Fill the page with maze squares|Patterned cover|Even the spine matches! Shizai still can't find the finish after three tries.
Mark two bright paths out|Journal shortcut|Less pattern, but the arrows finally point to the classroom.
No book. My knees learned the tiles before my brain did.|Three patterns in the book. One for each team.
The guide mastered the route. His roommate saved an empty seat. Journal sales and requests for directions both soared.|A tile rubbing appeared outside the study room. Late arrivals circle the turn they missed.|The pair reunited by the book drop submitted all three patterns. Arrows on the back cover led straight to class.`,
// 12
`One Seat on the Art Bus|Students recall weekend films and craft nights. An art bus also took students out of town to exhibitions.
Gallery regular with a box of ticket stubs|One bus seat opened. I want another shot of the gallery. My roommate's on her very first waitlist.
Take my pre-trip portrait|Ticket portrait|Last album slot filled. Her waitlist screen is still gray.
Offer my seat to my roommate|Waitlist alert|I'm staying. She carried my ticket box aboard like treasure.
Only the lake film screened. Another night with the tickets in my pocket.|Did you put the tickets in the credits? Dad recognized the first one!
Exchange student who never stops crafting|I want to weave my gallery memories. The projection crew needs my color strips to fix the subtitle machine.
Lay out a woven picture|Weaving palette|The water finally ripples. The projectionist has to use a white screen.
Sort strips for three screenings|Subtitle filters|A monochrome sketch for me. Color credits for all three screenings.
No bus ride. I drew ripples in my cup while waiting.|My first art bus! Even the return ticket went into my sketchbook.
Subtitler who hides jokes in the credits|Ten seconds left for the pavilion's reflection. Jixing wants those stubs on the big screen just once.
Aim at the ripple screen|Reflection screen|Ripples reached the ceiling. Everyone looked up. The ticket sequence got cut.
Connect a second projector|Credit projector|Half my ten seconds went to Jixing. The very first ticket's already fading.
That white screen showed every typo in glorious detail.|Enough for three shows. The last name finally got its own color.
Full album, finished weaving. The last ten seconds belonged to the lake. The tickets stayed offscreen.|Someone traced lake ripples on the bus window heading home. The sketch made the film night program.|The waitlisted student boarded. The filters arrived. When the faded first ticket filled the screen, two people started clapping at once.`,
// 13
`The Thirteenth Bridge|A mixed eight described training over the holidays and racing under thirteen bridges in their first Shanghai Head.
Rower who gets carsick on dry land|Just ashore and Coach wants extra laps. Our cox says the audio's dead. Tonight's review will be all hand signals.
Finish my dry-land workout|Endurance lap|Caught my teammates. Eight sets of gestures later, our cox isn't speaking to me.
Wire up the review gear|Review headset|One less lap. Everyone finally heard her call “Easy oars!”
That bridge shot made the wall. Ten minutes debating why my eyes were shut.|I peeked at the stroke breakdown. Now I know where I lag.
Cox who turns rhythms into verse|Those bridge calls could teach rhythm. I'd finish my lesson plan, but the photographer needs the recording for his film.
Keep the full recording|Rhythm lesson|Every change of pace is audible. The film goes silent.
Deliver the bridge audio|Sound card|Lost some prep time. He saved the sound of the bow cutting through spray.
My wrists ache. That last gesture just meant dinner.|Even the echo under bridge thirteen made it into the headphones.
Riverside photographer who loves meme faces|One photo fits by the Liwa River. Jiangjiang hates the one where she blinks. It's my favorite.
Show the blink with her permission|Under the bridge|She agreed. Also said she'll never look my way again.
Mark two slow strokes on the route|Stroke diagram|Less funny. She took the first copy.
No calls. I timed the cuts by splash size.|On tape you can hear laughter drown out every last call.
Extra laps couldn't fix the photo. In the silent freeze-frame under the bridge, that blink lasted forever.|The crew drew bridge thirteen at the bottom of the training log. On race day everyone added a stroke.|“Easy oars!” rang through the review room. Two slow strokes marked on a map brought eight rowers into sync.`,
// 14
`Eleven Blank Panels|Eleven old murals in Furong Tunnel were cleared to make room for new student art.
First-time muralist afraid of blank space|I've been staring at this wall since lunch. I want a shrimp three panels wide. A senior's looking for his old signature.
Design a three-panel shrimp|Shrimp sketch|The whiskers reach next door. He's searched every draft for his name.
Leave a corner for his photo|Old signature|Curled whiskers look good too. He found his roommate's name in the last corner.
Equal panels for everyone? My shrimp had better learn to duck.|That ocean-blue light fits the tail perfectly. No sketch needed.
Senior with four years of tunnel photos|New murals are great. Let's remember the old ones too. Can the judges spare the stands for a one-day show?
Sort the archive by year|Tunnel album|Turns out my favorite subject was my roommate walking away. No spare stands today.
Return the stands to the judges|Folding stand|No archive show. Room for two more first-year sketches.
The shrimp swallowed my name. My roommate recognized those two blue strokes.|Four names squeezed together like our old bunks.
Marine club judge who insists on fairness|Everyone's painting the sea. I'd share supplies equally. Shuicai needs a light to trace that tail.
Divide supplies three ways|Paint buckets|No more paint disputes. Shuicai can trace the tail by hand.
Save a blue beam for the shrimp|Tracing lamp|Two teams share a lamp. The white wall gains a wave.
We judged everything crouched on the floor. My knees remember.|Upright pictures! You can spot that shrimp a mile away.
The shrimp took three panels. Judges crouched over sketches. A new photo in the archive marked where the signatures once were.|A promise appeared in the tunnel guestbook. Next time, photograph every tiny signature before repainting.|Old names survived on film. New work stood on easels. Ocean blue rippled along a curled whisker to the corner.`,
// 15
`Red Caps in Slow Motion|Cherry blossom guides recall an elderly couple each insisting on carrying the other's heavy camera.
Fast-moving red cap guide|They want to recreate a photo from years ago. The next group is waving. Two stops on schedule or a slow walk together?
Lead both tour stops|Guide flag|Finished on time. They're still trading the camera bag. Nobody pressed the shutter.
Stay and photograph the couple|Reunion photo|The next group can wait. At last they're in the same frame.
One announcement and three groups came running. I need extra legs.|Thanks for saving me a break. My voice can handle another tour.
Patient photo club volunteer|He wants the old and new photos overlaid. I need the reflector to align them. My teammates need it for shade.
Align the two silhouettes|Then and now|Tree shadows match across decades. Another half hour in the sun for my team.
Return the shade to the rest stop|Sun shield|I'll compare by eye. They've got somewhere to put their water bottles.
Nobody took the picture. They posed in turns and brought me two half portraits.|Both in the frame! I'd like to print this one big.
Shift planner who lives by the roster|Batteries running low. All speakers on would save me shouting. Zhichun's overdue for a break.
Connect every loudspeaker|Roll call|Three teams in a minute. Zhichun's cap is soaked through.
Redistribute three teams' breaks|Break tokens|I'm running around finding people. Zhichun's enjoying a first sip of water.
No shade at the stop. Volunteers took turns hiding in shops.|Shield up! Two free hands to finish the handover sheet.
The tour returned on time. Two solo portraits became one. The speakers were already calling the red caps back.|The couple left a blank sheet of photo paper. Next time they wanted their guide in the picture too.|The couple got their portrait side by side. Under the shade, a guide finally took off that red cap for a drink.`,
// 16
`Who Sets the First Exam?|Academy students recall a history test on arrival, reading groups with mentors and older visitors who sit in on lectures.
First-year who rattles off dynasties like menu items|History exam soon. One timeline left to copy. An older visitor's lost on his way to today's lecture.
Check the academy timeline|History timeline|Dynasties straight at last. He took a detour and missed the introduction.
Guide him past two old gates|Lecture route|Two pages less to memorize. He told me about desks no timeline mentions.
Great replica lecture hall. The timeline I need is under the lectern.|Someone passed me a leaflet with the exact dynasty I forgot.
Lecture volunteer who collects elders' stories|He brought a yellowed lecture pass. Ten minutes to record him or move the desk back for the woodworkers?
Hear his story over a drink|Lecture pass|Only the back row had a clear view of the gate, he said. The woodworkers started standing up.
Move the desk to its mark|Old school desk|A three-sentence interview. They found a tenon underneath.
He arrived late and immediately asked for the opening again.|With a guide he spotted his old seat at once.
Woodworker dreaming of stage design|The model hall's finished. I'd light it for a night scene. First-years need those lamps to copy timelines.
Light the model windows|Window lights|Lovely, one by one. Someone holding a timeline pointed out all the light was inside.
Deliver a leaflet to Jianqiu|Foldout timeline|No evening show. The model became a memory aid for the exam.
No desk. My knees served as a lectern for half the talk.|That clever tenon made me redo the model joints.
Timeline copied, old memories recorded. Every lamp shone inside the model. First-years took their notes back to the dorm.|A handwritten exam question appeared by the door. What could you see from the back row? One visitor's memories held the answer.|The visitor showed new students his desk. Its tenon made the model. The foldout traveled from front row to back.`,
// 17
`One Less Light Tonight|Astronomy club campers lie on mats listening to star talks or wait by cameras through long exposures.
Star photographer devoted to long exposures|Just as I set up by the North Building, the rookies switched on flashlights. Save the shot or teach them the sky?
Shield the camera with a wall|Star trails|Finally a portfolio shot. The newcomers still want to know where north is.
Align the beginners' finder|Finder scope|Blurry night shot. Someone spotted the Big Dipper for the first time.
The building looked sunlit. My film came out pure white.|That dark spot by the tent fit my camera. Even the tiny stars above the roof came out.
Astronomy guide who wakes up at midnight|One more stargazing session? The tent crew's yawning. Four yawns already, and he's got morning class.
Hand out mats to three groups|Ground mats|Everyone found a first star. Someone's collecting mats till dawn.
Schedule a nap for the night shift|Sleep pass|One less constellation. He still remembered Orion after his nap.
Why does everyone have a flashlight? Let's start with north.|They found the Dipper themselves. Now I can show them nearby clusters.
Tent keeper who loves tidy gear|One missing peg earned me a month of teasing. I want full lights for inventory. Axian wants another shot.
Turn on all inventory lights|Count lights|Every peg accounted for. Axian capped the lens, looking darker than the sky.
Move the crate into shadow|Tent crate|Three trips for me. Not a single beam in his lens.
They look comfortable. I need the very last person up before I can pack.|That nap worked wonders. Found the missing peg in the lining.
Star trails captured, grass covered in stargazers. The peg count began. The next exposure came out white as a receipt.|They drew a star chart on the back of a mat. North was left unmarked for next year's rookies.|The rookies found the Dipper. The night shift got some sleep. With the crate in shadow, the second exposure caught a crisp roofline.`,
// 18
`The Unsigned Wind Chime|A Jiulong Lake fair featured handmade sachets, shell chimes inscribed with wishes, and board games.
Craft vendor with a booming voice|I want every wish on one string. Next door they blame the chimes for three straight chess losses.
Stitch a long hanging strap|Shell strap|One breeze and the whole stall sings. The chessboard moved out.
Move the chime stand away|Chime stand|Less noise to draw customers. The players finally came over to smell the sachets.
Every spice went into sample bags. Barely enough thread left for a knot.|A tail of thread on each sachet. Just enough to tie a shell.
Chess champion with a soft spot|One shell reads “Looking for friends.” Whose? I'm one win from ten. Nobody's spoken to the sachet maker all afternoon.
Slip two traps and finish the game|Endgame record|Ten wins! Looked up just as they were packing next door.
Invite the neighbor to play|Chess invitation|Streak ended at nine. Found a new opponent.
One ding and I forget my move. Even in defeat I have to say “Well played.”|Chimes far away. I heard my opponent sigh over a move.
Sachet seller slowly coming out of her shell|I need a full portfolio photo. I promised the chime stall some thread bundles to hang beside the shells.
Photograph the full set|Sachet lineup|Portfolio done. By teardown Beibei had run out of thread.
Share three thread bundles|Color thread kits|Three patterns missing. Three new sachets on the chime.
All afternoon I practiced saying hello over the cheers. Never did.|Came for chess, asked what went into every single sachet.
The chimes rang till closing. Ten wins, one lovely photo, two vendors who never exchanged names.|A shell-painted piece appeared in the chess box. The next day the wish for friends had a reply.|The champion lost a game next door and brought back a sachet. Three colorful bundles swayed among distant shells.`,
// 19
`A Letter in Gold|Student reporters covered the Ginkgo Festival calligraphy gathering, where students displayed inscriptions by their teachers.
Calligraphy novice with a crooked stroke|Half a day in line for one gold sheet. I want a huge character for “apricot.” My roommate wants a letter home.
Stitch a full-page character|Apricot motif|The crooked line became a branch. No room for an address.
Give my roommate half the paper|Half a gold sheet|Smaller letters. My roommate kept wiping both hands before touching the paper.
That close-up magnified my wonky stroke. More practice for me.|With the lights on, people can tell it says “apricot,” not “dunce.”
Homesick first-year who writes long letters|Three leaves inside my letter. I'd mail them before they curl. The photo team wants them for a minute.
Check two boxes for last pickup|Ginkgo letter|Made the last collection. The crew chased me halfway there with an empty frame.
Backlight the leaves with a mirror|Leaf vein projection|Missed tonight's mail. Now I've got a picture of leaf veins to send too.
No gold paper? I tore out an unfinished calculation from my notebook.|Half a sheet was plenty. I folded the line about missing home deep inside.
Student reporter with an eye for details|I want the moment the brush tip bends. Shuangbi quietly asked for help lighting the display first.
Catch the first brushstroke|Brush close-up|Beautiful flying ink. Shuangbi asked me to leave his name out.
Wire the display lights|Display wiring|Worth missing the brush. The whole character became a golden tree.
The leaves went in the mail. I focused on the last wet ink.|Veins projected in the corner look like a tiny hidden fan.
One character filled a sheet. The letter caught the last pickup. The crooked stroke made the front page.|A roommate shook gold dust from the envelope and drew a leaf with it. It became the first word of the reply.|Half a sheet held the letter. Veins lit a corner. Even from afar, people could read the golden character.`,
// 20
`Broom Meets Field Notes|Campus gardeners shared seasonal projects and practical classes featuring ginkgos, winter cherries and plum blossoms.
Work crew leader allergic to late submissions|I want the avenue swept by the bell. The field team circled leaves in chalk and declared them untouchable.
Park the leaf cart on its mark|Leaf cart|Submitted on time. The researchers came back to one lonely stem.
Reroute around both plots|Sweeping route|Last one out of class. Both chalk circles untouched.
Your postcard made the road a sea of leaves. Everyone thinks we did nothing.|Those flags make the sweeper turn away halfway down the road.
Seasonal observer who counts leaf veins|Last plot photo. I'd repeat the exact shot now. The postcard artist wants sunshine.
Repeat the original angle now|Fixed plot|We can compare leaf counts. The designer sighed at all that gray.
Angle warm light onto the leaves|Golden leaf shadows|Looks like honey candy. I'll note the lighting change.
The whole pile's gone. My official entry reads “Human intervention.”|Two intact circles. Today's record picks up where last week's ended.
Postcard artist who loves winter cherries|Cherry and ginkgo cards done. I want another batch. The work crew needs scraps for plot flags.
Make three matching sets|Season cards|Three complete sets. All the flag material went into borders.
Stitch scraps into markers|Plot flags|One less set. We'll recognize that tree next season.
Such a bleak photo. I added autumn colors to the envelope.|Every vein gleams. I hate to put address lines on the back.
Every leaf swept away. The log read “Human intervention.” Three autumn postcard sets were ready by the bell.|Two logs on one bench. One tracked falling leaves, one tracked sweeping. Next time the leader will keep one log.|The sweeper dodged two flags. Golden veins made the postcard. On the back, the observer recorded the light.`,
// 21
`The Eleventh Tree|At Hongjialou, students painted eleven trees for autumn and copied poems in eight languages.
Art volunteer obsessed with symmetry|Ten trees painted. I want to fill the last one. Translators say they'll have to write on fallen leaves.
Fill the last panel as planned|Autumn motif|A continuous painted scroll! The translators had to hold up their work.
Arrange three stacks of labels|Multilingual labels|One patch left plain. Eight scripts made another painting in the wind.
Tree eleven's half hidden. Should've put the finale first.|Lights by the tree! Even the leaves under the canopy show.
Translation proofreader who loves catching errors|Two characters worry me. Checking the original might cost us the night shoot. Five minutes left.
Stay and check the source|Bilingual text|A missing character! The photographer's packed the tripod.
Lend the draft for a test shot|Draft label|I'll double-check later. At least nobody wasted a sunset.
No space. Eight people held up eight labels like a poetry flash mob.|Labels in order. Even time to discuss line breaks.
Impatient photo club president|Almost dark. Shoot the sunset panorama or move lights and rescue the tree behind the crowd?
Catch the last sunlight|Sunset panorama|All the sunset. Tree eleven hid behind an umbrella.
Switch on the fill lights|Tree lighting|Sunset didn't wait. Adai's last painted leaf survived.
The moon was up before proofreading ended. I set up twice.|Can't publish the draft, but I could plan the angle.
Eleven painted trees, eight flawless translations. In the panorama an umbrella upstaged the last tree.|A note appeared beneath the trees. Someone had drawn yesterday's laughter in a ninth language.|Labels and art shared the space. The proofreader made the test shot. Every leaf on tree eleven glowed after dark.`,
// 22
`A Single Thread on Screen|At a silk museum students saw traditional reeling tools and designed patterns on interactive screens.
Pattern designer who fills every inch|Digital loom deadline at Su Daqiang Hall. I want a full screen. Amian needs blank squares to teach warp and weft.
Stitch a full clock tower|Tower swatch|Used every thread. Amian's pointer hunted ages for the first stitch.
Prepare three demo sets|Thread spools|Skipped a border. Even beginners knew what to thread first.
The album only shows me unpicking stitches. Not a scrap of finished work.|Backlighting revealed even the finest tower window threads.
Textile tutor who takes things apart|I'd teach by dismantling this old machine model. The reporter wants a picture while it's whole.
Wire the breakdown demo|Demo wiring|Gears spinning in plain sight. The casing was off before the camera was ready.
Roll it intact to the photo mark|Silk reeler|Ten minutes less to dismantle it. One rare shot of the whole machine.
Stitches too dense. I taught threading with chopsticks.|Three sets of spools. Even the back row followed along.
Magazine photographer drawn backstage|Hands unpicking stitches or the finished tower? Just one color page in the budget.
Photograph the hands|Behind the scenes|Fingers all over the cover. Next time the designer's holding the work up to eye level.
Shine through the weave|Backlit textile|No faces. A whole window in an inch of silk.
Already dismantled. I followed the parts down the table with my camera.|That intact machine matched the old photo in the case perfectly.
Dense embroidery, a thoroughly dismantled machine. Readers saw two hands on the cover and guessed watch repair.|Back at the tower, three students matched a thread to the photographed window. Next class brought a hand-drawn threading guide.|Three spool sets taught the rookies. The machine was photographed whole. Backlit silk revealed even the finest window frame.`,
// 23
`Do Donkey Rolls Really Roll?|Local and international students learned to press date pastries and make Beijing's soybean-dusted donkey rolls.
Pastry apprentice who judges by looks|One flower mold. I'd fill a matching box. Our exchange student is falling asleep holding his dough.
Trace the mold onto the box|Date blossom stamp|One flower bloomed twelve times. He's molded his dough into a duck.
Share dough across three tables|Practice dough|Half a box less. Everyone pressed a first flower.
The tasting line turned the corner outside. No time to wrap anything.|Great instruction cards. Nobody asks if they have to roll on the ground anymore.
Exchange student studying slang|I thought donkey rolls were a sport. I even wore sneakers. Lunch first or tell the reporter?
Try the Weigongcun special|Table dictionary|Learned the “pull” in hand-pulled noodles. The reporter's turning into dough waiting.
Send my exact words to the reporter|Interview quote|Still hungry. She's already laughing over her headline.
Never got the mold. Gave my duck two enormous feet.|I've shown my first date blossom to my family three times.
Student food columnist|I'd love a laugh-out-loud headline. The chef wants an illustrated guide to prevent tomorrow's traffic jam.
Frame sneakers with pastries|Sneaker snapshot|“Ready to Roll in Running Shoes.” Another whole team signed up.
Turn interview notes into a guide|Recipe cards|One less photo. Half the questions gone.
Saved a whole page for his interview. Got a noodle selfie.|He'll let me print the sneaker story if I mention how good the pastries smell.
Twelve perfect pastries. The sneaker photo drew a crowd. Half an interview page became noodle reviews.|A comic appeared by the stall. Sneakers first, soybean flour last. Passersby could fill in the middle.|Three tables pressed date blossoms. The shoe joke went up beside the guide. Tomorrow, slippers will do.`,
// 24
`Glow Run, Stop Five|A night run took students and staff around five stops on the Lower Campus loop before returning to the main venue.
Night run captain chasing records|Another scheduling clash at Longgang Spiral Hall. Time for a speed lap, but our last two stations need glow bands.
Sprint the full lap|Timing band|Ten seconds faster! Stop Five lit their wrists with phones and sighed at me.
Deliver bands to both stops|Glow bands|Two extra minutes. The last stop glowed like a river.
Nothing but lights in that shot. Where's the captain? Ran out of frame, I said.|Perfect finish lights. First time I've seen my face crossing the line.
Data volunteer who hates missing entries|Five checkpoints, one lamp short. The photographer's worried about glare and wants the fifth lamp for her shot.
Connect all five check-in lights|Check-in lights|Every last runner logged. The photographers gained a tiny sun in their light trails.
Sort bands into three brightness levels|Color bands|One extra column for me. Now she can tell the groups apart.
The captain sped past. At the last two stops we wrote numbers on our hands.|Bands on time! I could spot missing runners halfway down the road.
Night photographer who likes empty frames|I want a loop of light around Spiral Spud Tower. The captain still hasn't got a clear finish photo.
Capture the whole loop|Spiral Spud lights|All five points connected. His face is a streak again.
Light the finish line|Finish lights|No full loop. I caught the second he gritted his teeth and beat his best.
Stop Five nearly outshone the tip of the tower.|Color bands! I can even pick out the walkers at the back.
Ten seconds faster. Five lights on. A perfect circle in the exposure and no clue who was leading.|They waited for the last runner to join the group photo. Stop Five got a new name, “We'll Wait for You.”|Bands reached every stop. Even the walkers recognized each other. Under the finish lights the captain finally got his shot.`,
// 25
`Mail to the Other Twin Ducks|One new arrival came from Shuangyashan in Heilongjiang. That year's admission packs included pressed pu'er tea.
First-year northerner with a good compass|I'm from Shuangyashan, “Twin Ducks.” My roommate thought I meant downstairs! I'd mail the tea home as proof. He's invited everyone to brew it.
Take the tea to shipping|Tea parcel|My family finally understands the southern Twin Ducks. My roommate brewed plain water.
Share tea across three welcome tables|Tea samples|One less souvenir to send. Three tables of people know my name.
Only the southern photo made the card. Dad looked everywhere for our street.|Side by side, those pictures show how far I came.
Tea club member always offering refills|I'd tell the tea cake's whole story. The map crew's waiting for our group shot at Swasey Hall.
Talk tea over a latte|Tea country notes|Coffee in the cups, tea in every sentence. The map team got a photo of a table.
Deliver the welcome photo|Welcome portrait|The tea story got cut short. Every smile made the layout.
We rated the tea cake over plain water. Both detected a sweet aftertaste.|Three tables shared a brew and started asking where everyone came from.
Map designer partial to old buildings|One postcard panel left on the map. I'd fill it with Swasey Hall. Xuesong wants his hometown on it too.
Fill the frame with Swasey Hall|Southern postcard|A full page of red brick. Northern address beside the stamp.
Stitch a postal route north|Two-city mail route|A little square for the hall. Just enough room for another city.
The photo's on a coffee table. My layout's a row of blank faces.|That row of students with cups filled the gap perfectly.
Tea went north. The club talked tea over coffee till closing. Southern brick filled the card, home a line beside the stamp.|A Twin Ducks card circled the dorm twice. They'd use the same name on replies and guess direction by postmark.|Three tables shared one tea cake. The photo made the deadline. A stitched mail route linked both cities.`,
// 26
`A Swan and Some Space|Huxi volunteers marked Bird Week with black swan and demoiselle crane photos, quizzes and puzzles outside the canteen.
Quiet bird guardian with sharp eyes|Crowds at the swan. Silence at the crane. I'd split visitors up. The puzzle team wants both displays together.
Stagger visits to two exhibits|Crowd guide|Both birds got attention. The puzzle team shuttled pictures back and forth.
Roll the boards together|Comparison panels|Longer crowd duty for me. Kids can compare birds at last.
Huge swan in the photo. They're asking to get closer again.|Beautiful open water. People stand back and wait for the swan now.
Puzzle host who collects trivia|One piece missing. I'd finish the crane's feather pattern. The photographer wants the lights dimmed first.
Restore the missing wing|Feather piece|Someone guessed demoiselle crane! The glass also captured our photographer.
Divert the case reflection|Display mirror|One feather short. People are debating what it should look like.
Running between displays to check names got all my steps in.|Side by side, even kids can spot the difference in their necks.
Bird photographer dreaming of the cover|One telephoto shot. Crop to the swan's eye or keep the whole lake behind it? Which for Cricket Hall?
Crop to the eye|Swan eye|Got the cover! Weizi wants “telephoto” in much bigger letters.
Caption the wide shot from field notes|Quiet watching guide|A tiny swan beside the words “Wait for it to swim over.”
There I am in the glass, taking my own headshot.|Glare gone. You can see droplets on the feathers.
Two busy exhibits, one complete puzzle. A swan eye filled half the cover. The bird team put “telephoto” in bold.|A child returned the first quiz card. On the back, “Can I give the talk next year?”|Panels together, glare tucked away. The swan was tiny, but everyone noticed the water.`,
// 27
`Who Invited Gulls to the Theater?|Yushan held a seagull-themed drama week. A student group also gave talks on seals at the fisheries museum.
Drama director terrified of dead air|We need a downpour onstage. The marine club needs my transparent screen for a seal talk. Same night.
Keep the screen for rain|Rain loop pipe|First raindrops and everyone lifted their feet. Next door got a blank wall.
Fake rain with sidelights|Ripple projection|Fake rain fooled them. The marine club hung diagrams on the screen.
A seafood bowl in every lap. Couldn't hear my opening line.|Cart outside. Nobody slipped out before the end!
Marine guide who diagrams everything|Room for a whole coastline model beside the lectern. The food crew needs a serving hatch.
Fill the row with coastline|Coastal cross section|Beach to seabed in one talk. The cart takes a detour.
Fold the edge into a chart|Intertidal foldout|Hatch clear. You can see a seal through it.
No screen. I spent three minutes posing like a seal against the wall.|Screen up. They finally recognized a seal.
Gregarious canteen taste tester|Noodles need serving hot. The director wants to wait for curtain call. I'd start in act two.
Taste a bowl inside|First bowl|Sold out! The back row clapped like spoons on bowls.
Route pickup outside|After-show line|One turn to the queue. No spoons in the soundtrack.
Crossing half a coastline per delivery. The soup's getting cold.|That hatch beside the foldout fits one bowl perfectly.
Feet tucked away from stage rain. A coastline blocked the aisle. Spoons rang out over the applause in act two.|Two programs became a paper gull perched on the cart. Half a noodle ticket hid in its wing.|A seal appeared on the screen opposite the serving hatch. Only after the last line did the smell of noodles follow the audience out.`,
// 28
`Just One Ginkgo Leaf|West China students joined “Kiss of a Yellow Butterfly” with ginkgo photographs, paintings and poems.
Film lover reluctant to click|One intact leaf under the clock tower. I'd photograph its shadow. The poets want two lines on the back.
Press it under glass|Ginkgo reflection|A gold butterfly on the clock face. Sealed too tight to write on.
Project it and lend the leaf|Leaf light|A butterfly of light in the darkroom. A leaf for the poets.
So much glare everyone thought it was a selfie show.|That dark border caught the tower's shadow perfectly.
Dental student who aligns every comma|I'd copy my whole poem onto a label. The framer saved me half a sheet.
Copy the full poem indoors|Poetry draft|Nineteen lines intact. The painting loses an edge.
Weave one line into the border|Leaf poem|Six characters capture autumn. Enough paper left to mount another painting.
My writing surface is under glass. Good thing there's a label.|Writing looks lovely on a leaf. I even dropped the punctuation.
Art club framer fond of bright colors|Show every brushstroke in bright light or leave darkness for the projection?
Light every panel|Gallery lights|Every stroke visible. Glass full of faces.
Move the easel for shadow|Floor easel|A darker corner brought the clock tower's reflection out.
The poem covered the signature. I had to cut again.|The verse framed one painting. Spare paper mounted another.
Leaf under glass. Nineteen lines crowded out the frame. Lights on, the audience could only see themselves.|After closing, three friends waited for another leaf to fall. Nobody picked it up. They wrote the time behind the label.|Six characters on a leaf. Room for a second painting. As the lights dimmed, the tower returned to the leaf.`,
// 29
`The Sinking Study Chair|Graduates remember a worn study chair that slowly sank beneath whoever sat on it.
Mechanics rep who measures every wobble|My old chair keeps getting shorter. The exhibition wants the original. The monitor needs a replacement.
Document the descent first|Height log|Three heights on camera. Someone waited standing in back.
Tag it and send for repair|Repair route|I kept the data. He got a chair that stays up.
Only front-row names on the list. Any standing tickets?|Got that spare standing ticket. Even room for my tape measure!
Monitor who swears by first come, first served|One extra row of desks means more seats. It also leaves no aisle for the graduation display.
Restore the back row|Study desks|Three new seats. The board's behind the door.
Spread out models and chairs|Space allocation|Board inside. Seats split across three study rooms.
During your slow-motion shoot the queue moved slower than the chair.|First thing I did with the repaired chair? Sat through a whole class.
Yearbook editor racing for the cover|Photo deadline! I'd shoot the seated front row. Some people spent four years standing in back.
Capture the front row|Graduation portrait|Perfectly straight cover. Back row's asking about retakes.
Give the back row standing tickets|Standby passes|Even the photographer's in. Everyone stood. The chair got a day off.
Spent half the afternoon hunting for that board behind the door.|Three rooms made a triptych. Even the aisle got cover space.
One chair recorded at three heights. Three seats gained. Display behind the door. The back row still awaits a portrait.|The chair's measurements made the guestbook. Someone from the back row finally signed the first page.|The descent graph made the display. Three rooms filled up. Everyone stood for the photo and pulled the photographer in.`,
// 30
`Behind the Camel License|A novelty campus license grew out of a joke about riding camels to class. Students had ordinary commutes.
Merch seller with deadpan jokes|One space on the camel license. I'd put “Reverse camel parking.” Our guide wants a real shuttle map.
Stitch a reverse-parking seal|Camel stamp|Everyone wants their paper camel stamped. The directions queue wraps around three times.
Map the way to the dorm|Pocket map|The rookies found home. I hid the joke in the fold.
Thirty questions about camel rentals before I even opened.|Joke clearly marked. I can focus on stamping.
Guide whose feet outrun her words|One last shuttle. I'd save every seat for lost newcomers. The paper has a crate of cameras.
Lead a route practice lap|Welcome run|Everyone kept up. Cameras still sunbathing at the gate.
Split baggage three ways|Arrival luggage|People and gear aboard. I held a tripod the entire ride.
Someone showed me the reverse stamp and asked where to park. Help.|That little map saved half my voice.
Cartoonist who laughs at anything|A real camel cover would be hilarious. I'd hate next year's class to arrive carrying hay.
Fake a ride with perspective|Trick cover|Great cover. Comments already asking where to buy camel bells.
Proof over coffee with the seller|Fine print|“Just a joke” went from the coaster to the back cover.
No gear on the bus. I used my phone.|Camera delivered. Even the lens cap had a baggage tag.
The camel stamps ran dry. The shuttle filled up. As the paper appeared, a “Camel bell wanted” note appeared on the camera crate.|Someone scribbled a seat number on a license before departure. Next year's class mistook it for a bus route.|Newcomers read the map. The tripod made the bus. Only on the back cover did they discover the camel driving test in the fold.`,
// 31
`Keep the Time Capsule Dry|New and returning students folded paper boats for a time capsule before teaming up for challenges.
Model boat senior who thinks big|My paper ship has three decks. It'll fill the box. My roommate has notes from the entire class.
Pack the ship intact|Three-decker|Hull pristine. Notes returned to sender.
Flat-pack three sets of parts|Boat kit|Everyone got to rebuild it. Half a layer still free.
Chased the shadow all night. At dawn I noticed the boarding pass never got packed.|Light inside! The paper windows finally look real.
Class courier who dates every inch|Letters to our future selves nearly fill the box. I'd seal them in. Lighting needs a cable through it.
Seal the box now|Moisture seal|All letters safe. Projector cable dangling outside.
Leave a cable channel|Cable slot|One bent envelope corner. The box will light up when opened.
Such a huge ship. Another night in the dorm holding letters.|Flat decks make excellent backing boards. What a relief!
Night photography rookie hooked on reflections|A ship shadow across the wall or one tiny ticket inside? The lamp only points one way.
Flood the wall|Ocean liner shadow|A liner in the Minhang Wilds! Can't see the tiny ticket.
Aim into the porthole|Porthole lamp|One window, one old ticket. Come closer.
Watertight seal. The lamp stays outside.|Perfect slot. We all saw the moment it opened.
Three decks packed intact. A dangling cable. The projected liner filled the wall, dwarfing a tiny ticket.|Three soft knocks on the lid. Roommates knew the code. Come back together in ten years to open it.|Loose decks protected bent letters. The porthole lit up as the box opened. Everyone found an old ticket.`,
// 32
`Deadline Under the Lychees|Student journalists wrote about hillside lychees, naming their magazine and juggling classes with interviews.
Reporter who talks faster near deadlines|I want a perfectly round tree shadow on the cover. Our designer leaves for class at six, copy or no copy.
Wait for the perfect circle|Tree shadow cover|Round shadow, empty layout desk.
Deliver the draft first|Interview draft|Two quotes lost. She made class on time.
Third coffee. Honestly, all I see on that cover is camera shake.|After some sleep I can see two words to cut from the headline.
Layout rookie who fills every square|Last column. My long illustration or a recruitment ad for night editors?
Fill the page with art|Lychee grid|Every millimeter used. Night shift still short.
Share space across three sections|Page allocation|Stamp-sized picture, fully staffed night shift.
After six? I had to edit the cover outside class.|Early copy! I even got to choose a font.
Duty editor who sings when sleepy|Stay up all night for this edition or let the reporter sleep and publish at dawn?
Refill and finish tonight|Night proof|Out before midnight. Good luck getting up tomorrow.
Nap before proofreading|Morning proof|Late morning edition. Three typos caught.
No recruitment ad. Just me again tonight.|A first-year volunteered! Lesson one, switch off the lights.
A shadow round as a seal. Art to the last millimeter. After midnight's deadline, a row of empty seats at morning class.|Outside the print room a semicircle of shade stretched into a line. A note on the roster read “Next deadline, check morning classes first.”|The designer made class. The ad found an editor. A few minutes late, the morning edition lost three headline typos.`,
// 33
`Random Teammates, Hands Up!|An orientation hunt teamed strangers up at random to visit landmarks and take creative group portraits.
Photo rookie who loves levitation shots|One random teammate collects library reflections. I want our jumping shot first.
Catch everyone airborne|Floating portrait|Everybody flew. The sunset vanished from the glass.
Angle a mirror to save sunset|Reflected glow|One jump. Two skies in the photo.
Three photo sets together and my shoe lands first.|Just enough space to edit the photographer in too.
Shy, observant materials student|I want ten minutes alone with the best window. Our captain's waiting at the last stop.
Stay and adjust display lights|Reflective stand|Brightest spot captured. Team flag disappearing.
Take the covered shortcut|Walkway route|Half a window captured. Nobody left behind.
Sunset wouldn't wait. I recreated it with a desk lamp.|The mirror saved a brighter sunset than my own shot.
Orienteering captain occasionally off course|Nine squares due at the finish. All three checkpoints or one space for the person behind the lens?
Submit three complete sets|Checkpoint sets|Full marks. Photographer outside the grid.
Run back for the photographer|Spare photo slot|Last square says “Photographer was here too.” Team complete.
Waiting at the finish, I nearly polished the flagpole smooth.|Put that covered shortcut in the orientation guide.
High jumps and brilliant reflections filled the grid. Perfect score. Nobody could find the photographer.|In the group chat, someone spotted a camera hand reflected in glass. After the team disbanded, that hand became the chat icon.|A sky on each side of the glass. Half a window, a whole team. The last square went to the photographer.`,
// 34
`An Empty Seat at Clear Water Bay|Former paddlers formed an alumni dragon boat crew at Clear Water Bay and welcomed beginners to training.
Alumni paddler glued to a stopwatch|We're one paddle short. I'd put a veteran in. A rookie's waited a week to try.
Race to choose the fastest reserve|Reserve seat|Veteran aboard, great time. Rookie's gloves back in the bag.
Rotate practice crews|Practice paddle|One beat ahead, two behind. Everyone touched water.
Shore lit like noon. I thought we had extra practice.|One beam across the finish. Timing made easy.
Rookie drummer who babbles under pressure|I want the whole shore to see my rhythm lights. The recording crew needs the sundial shadow.
Light the whole rhythm strip|Beat lights|No counting aloud. Three overlapping shadows.
Wire a lamp beside the drum|Drum lamp|Just the sticks lit. Sunset still visible from shore.
No trial paddle. I took up drumming.|My half was the slowest. I remember every stroke.
Timekeeper who timestamps every photo|Recording the finish, I can keep every face sharp or keep the line in frame.
Focus on the lit crew|Crew portrait|Every face clear. The last few finishes are guesswork.
Direct light at the finish buoy|Buoy beam|Only silhouettes, but timing down to the second.
Three shadows from those lights. Time to change angles.|That little drum lamp let me read the sundial.
Veterans set a great time. Shore lights cast triple shadows. Despite perfect portraits nobody dared write a finish time.|They tied a cloth strip to a paddle. First-timers write down the first drumbeat they hear.|The rookie got a paddle. A pool of light by the drum left sunset intact. Silhouettes crossed the line to the second.`,
// 35
`One Extra Step in the Offer Letter|A welcome kit let students build Red Bird Plaza. Three steps represented the first three undergraduate majors.
Model maker always adding a level|One extra tier for Red Bird? The spare cardboard belongs to the station builders.
Build a fourth tier|Raised platform|Red Bird towers above us. The station's just a foundation.
Divide spare card three ways|Model card|Only three steps. Station got a roof and a sign.
My fourth tier disappeared in that sea of light.|Three shadows marked the steps like a ruler.
Systems student who knows every stop|Shortest shuttle route finishes my homework now. A plaza detour picks up the lighting crew.
Build the shortest return line|Paper bus route|Bus back early. Lighting crew in the wind.
Add a plaza connection|Plaza shuttle|Half a lap extra. They squeezed onto the last bus.
No stop sign. I donated my name tag.|A station roof! Our paper bus is safe from the AC.
Model lighting designer full of surprises|Tonight's unveiling. I want a sky of stars. The builders want three visible steps.
Light a galaxy|Star lights|Crowded stand, steps lost in glare.
Save three beams for the steps|Step spotlights|Three beams, three plaques. Everyone who got the reference smiled.
Missed the last bus. Only brought lights that fit my pack.|Thanks for the ride. Every light strip and power supply made it.
Fourth tier built. Bus home early. The stand glittered like stars, but nobody could count the original steps.|The gift box lid became a message board. Someone drew a stop called “Wait Till I Finish Building.”|The station got a roof. The last bus collected the lighting crew. Three beams picked out three steps beneath Red Bird.`,
// 36
`Retirement of the Straightedge|An Innovation Tower graduation show reimagined everyday objects to explore habits and identity.
Graduating designer in love with curves|My project is a ruler that bends. Give it the whole wall or leave an edge for directions?
Cover the wall in curves|Curved ruler motif|Straightedge officially retired. No straight edge for the map either.
Move the case to the corner|Ruler display|Half a wall left. One arrow straight to the lift.
Just curves in the print. I'd like one shot with the markings.|Sharp markings! People finally recognized a ruler.
Wayfinding volunteer who hates losing visitors|I'd light every path. Next door's shooting reflections and hates the glare from my arrows.
Light all arrows|Direction arrows|Nobody lost. A dozen bright lines in the case.
Walk the unlit route|Unlit path|Two extra floors for me. Everyone's work free of glare.
The ruler took the wall. I held the first sign myself.|Empty corner! Even room to mark wheelchair access.
Exhibition photographer with a spotless frame|I love a photo that leaves you guessing. The artist wants a recognizable ruler.
Shoot silhouette and reflection|Outline shot|Everyone sees waves. Nobody guessed ruler.
Light the markings from the side|Scale light|Zoom in for every millimeter. The designer's eyes vanished in a grin.
The reflected arrows held a meeting in the glass. Three camera moves.|Finally a display without arrows in it.
A wall of waves. A dozen arrows reflected in glass. Voted best seascape, the designer held up a ruler.|Someone measured from lift to exhibit. Halfway there they realized they'd followed the curve all along.|Half a wall pointed to the lift. Light spared the other exhibits. Zoom in and every millimeter survived.`,
// 37
`Smiles on Wheels|Students turned used pallets into mobile gardens and decorated repurposed planters with smiles.
Planning lead who puts wheels on everything|Wheels for every pallet! The smile team wants at least one permanent home.
Take the garden on tour|Garden pallet|The garden wandered off. The smile signs are still waiting.
Share pallets across three groups|Old pallets|Smaller mobile garden. Permanent home for smiles.
Pinwheels everywhere. Couldn't even roll out of the garden.|Those marks helped me steer clear of the hose.
Gardening artist who hates blank pots|I'd give every pot a smile. The hose crew wants a clear inspection line.
Cover every pot|Smile stickers|Happy pots. Very unhappy valve hunter.
Mark the watering route|Water line|One less row of smiles. Switch exposed.
I'd barely planted the signs before the garden rolled away.|Three boards left. Enough for a row of smiles.
Field recordist inseparable from a recorder|I need pinwheels across the path to record a chorus of chimes. The exhibition cart's coming.
Wait in the breeze over coffee|Chime recording|Caught chimes and wheels protesting together.
Guide the cart through first|Lane marks|Just a few chimes. No wheels crushing the hose.
Five minutes hunting for the switch among smiling faces.|Clear line. No dripping water stealing the show.
Garden gone, valve hidden behind smiles. On tape nobody could tell chimes from wheels.|One empty pot stayed behind. Next morning a note inside asked if the garden might visit the dorm next.|Smiles found a home. The inspection line stayed clear. The cart rolled quietly past, leaving a few chimes by the hose.`,
// 38
`Who Sings for the Duck?|A student sound map paired bird calls with photos and locations. Others could upload sightings too.
Bird listener who knows calls blindfolded|Beautiful call recorded. The Nottingduck sign blocks the tree. Prettier sign or better directions?
Photograph the sign for the cover|Duck sign|Downloads doubled. People ask if plastic ducks sing.
Pin the exact tree|Birdsong pin|Quieter cover. Listeners found the right tree.
Everyone credits the duck. I had to write a correction.|Quiet narration. I can finally hear the blackbird.
Architecture volunteer who takes window notes|I need a sound pattern and visible window markings. The broadcast crew needs this view.
Pattern every pane|Birdsong pattern|Readable sample. The broadcast is solid dots.
Shift the camera past the markings|Window angle|Markings intact. Nothing but treetops on camera.
Half an hour listening by the plastic duck. All footsteps.|Perfect pin. I can see the tree from the window.
Campus announcer with a killer quack|I practiced that opening quack for a month. The recordist wants untouched ambient sound.
Refill and record my intro|Duck intro|Lost the lead singer poll to a plastic duck.
Borrow the original call|Birdsong audio|Five seconds without speech. People still listened to the end.
Patterns fill the screen. I'd better carry this with sound.|Treetops fit the recording. I put my mic down.
Downloads doubled. Dots swallowed the treetops. After a month of practice Luoluo lost the lead singer vote to plastic.|A listener spliced the first and last calls. After much headphone debate everyone went to the tree for answers.|Tree visible, window markings intact. In five quiet seconds someone heard the reply from the treetops for the first time.`,
// 39
`Table Four|The residential college buildings feature four courtyard themes and common spaces including shared kitchens.
Banquet chef who rhymes the menu|Four courtyards, one feast. I want a hot dish everyone knows. Power for the stove or the lights?
Taste the signature dish|Chef's tasting|Applause for dinner! Two window tables read menus by phone.
Stagger power use|Kitchen slots|Last plate five minutes late. Four tables lit.
Everyone watched the wall patterns. Nobody remembered my rhymes.|Menu stitched into the runner. Even room for allergy warnings!
Energy club steward who sees equations in lights|Light all four courtyards or save power for the table runner machine? Rehearsal's starting.
Illuminate every courtyard|Courtyard lights|Four walls, four seasons. The runner machine quit.
Wire the runner machine separately|Runner power|One less row of lights. More stories on the tables.
Searched the whole kitchen. Borrowed one flashlight.|Schedule on the door. Even Table Four knows when lights come on.
Runner designer who loves house ceremonies|I want one huge projection of four courtyard motifs. The chef wants space for dish names.
Project the house patterns|House crests|Window patterns everywhere. Half the room's asking what they're eating.
Stitch menus onto runners|Banquet runner|Our magic school's first spell is tonight's special.
Held the plug up for ten minutes. Nobody noticed.|Machine running. All four tables ready at opening.
Applause for hot food. Four walls performing four seasons. Phones lit up one by one as diners tried to identify dinner.|Someone folded a handwritten napkin menu into a place card. Next day Table Four gained a dish called “Another Bowl, Please.”|Five minutes late, four tables glowing. Courtyard stories on runners and a name for every dish.`,
// 40
`One Missing Graduate|A virtual graduation fair recreated campus landmarks and helped graduates rediscover class photographs.
Reporter determined to include everyone|One space on the Guanghua photo wall. I've got the final cap toss. Our web editor's in none of the photos.
Catch the flying caps|Graduation cover|Caps like blackbirds. Our developer behind the screen as usual.
Invite the crew for a retake|Retake invitation|Everyone back in gowns. Timer gets the shutter this time.
Tiny squares everywhere. Time to hunt for my cap again.|That white border makes the group look like a postcard.
Web editor with three drafts per sentence|I'd put a twinkling light on every landmark. Our class rep says the album needs the bandwidth.
Light every scene|Virtual fair lights|Festive! The class rep's phone is spinning.
Reserve bandwidth for photos|Album space|Half the lights. Even old phones load every group shot.
Of course I'm missing. Someone has to edit everyone else.|That invitation was the first time I felt like a graduate.
Class rep who edits everything into squares|Album due. I like nine-square grids. The photographers say cropping ruins the skyline.
Build a tiled back cover|Class mosaic|Seamless grid. Two missing tower tips.
Sort originals in the library|Wide originals|Both towers and the field fit. Bigger file than my thesis.
With all those lights I memorized the loading animation.|Light page. Grandma opened the photo herself.
Blackbird caps and flickering lights. When the grid finally loaded on an old phone, both towers were missing tips.|Visitors kept counting caps. The class rep added a line below the wall. “If you're outside the frame, please sign here too.”|The timer took the picture. Old phones opened it. Turn the album sideways and both towers and the field fit together.`,
// 41
`Half an Hour for a Leaf|Interviewed about autumn, students described pressing plane leaves in diaries and reserving half an hour for a walk.
Leaf club president archiving autumn|A plane leaf as big as my diary. I want it. A senior waiting for light wants it left alone.
Press it in my diary|Plane tree diary|One thicker diary. One bare brick in the frame.
Photograph the leaf in place|Leaf portrait|The wind blew. Even my diary remembers which way.
Traded my writing time for an interview. Didn't finish a page.|No deadline. Finally time to choose my own leaf.
Energy engineering photographer chasing sunset|Ten minutes of sun. I'd kill the streetlights for silhouettes. Runners still need the road.
Simulate dusk in the gallery|Twilight lights|Perfect silhouettes. The running club photo has to wait.
Add reflectors along the track|Track reflectors|Halos on the silhouettes. Runners out on time.
Leaf gone. That brick became my star.|At last, sunset shining through the leaf. A week's wait.
Running club reporter planning to the second|Half an hour left. I want quick interviews on the run. Someone wants quiet with a tree.
Interview on the move|Morning run column|Full story. Someone quietly put headphones on.
Give the interviewee a coffee break|Half an hour off|Half a page free. Exactly enough for a life-size plane leaf.
Photo delayed. Time for two more questions.|The roadside reflectors caught every smile.
A thicker diary, a bare brick. Silhouettes and interviews filed. The runners still awaited daylight for their photo.|Three people recorded three different lengths for half an hour beneath the tree. Next time they met, a leaf marked the page.|Wind left veins in the diary. Dim lights saw the runners off. Half a newspaper page held one entire leaf.`,
// 42
`Last Train to Yesterday|Three vintage locomotives from different eras share the railway campus with passing students and graduation portraits.
Rail fan who knows timetables by heart|Three engines, three labels. I'd fill the panel with history. Graduates want the blank side for photos.
Weave a full-width timeline|Engine timeline|History connected. A year above every head in the photo.
Move history around the corner|Rolling display|Wheels visible. One extra turn for visitors.
Labels like mirrors. I read them on tiptoe.|A beam right on the engine number. Easy tour!
Class rep on seating plan number seven|Let the musicians go first? They have a show. Everyone else is already lined up.
Shoot the planned lineup|Engine portrait|Every face clear. Only instrument cases represented the band.
Guide the musicians through|Fast lane|Two lines. The musicians got their photo and made the auditorium.
Nobody wanted to stand beneath the year an engine was scrapped.|Just enough room for the front row beside that wheel.
Metallurgy musician collecting train tickets|I'd put a wheel on our score cover. The guide needs a readable plaque first.
Light all three sides|Wheel stage|Gleaming cover. Three suns on the glass plaque.
Light the engine number first|Plaque sidelight|Number lit. A wheel outline like a bass clef on the score.
My music stand made the photo. I didn't.|That lane saved me. Took a class photo to the performance.
A year above every head. The instruments arrived late. A dazzling score cover and three suns on glass.|The engine stayed put. A handwritten timetable appeared by the wheel, next reunion penciled in under arrivals.|Wheels emerged from behind history. Musicians made both photo and show. A clear engine number and a bass clef on the score.`,
// 43
`Do Subs Count as Starters?|A campus snowball tournament used starters and substitutes in short, best-of-three matches.
Snowball captain fixated on the score|Our sub wants a round. The veterans just learned the formation. Swap anyone and we might forget which way to face.
Drill the original lineup|Snow formation|Formation held. The sub's still warming gloves on the sidelines.
Share playing time over three rounds|Rotation list|Score tied. Everyone finally has an action shot.
All snow in that picture. I look like I'm coaching the weather.|Lights stayed on till our sub got back. This team shot's a keeper.
Benchwarmer insisting it's warm|Two rounds waiting. I need a hot drink. Our scorekeeper needs dry gloves across the field.
Warm up with a latte|Hot cup|I'm warm. She flipped every score with frozen hands.
Deliver the spare gloves|Spare gloves|Those gloves are thick as snowballs. Hope she doesn't flip three to eight.
Enough praise for my glove warming. Let me play next time.|Three minutes playing warmed even my toes.
Scorekeeper chasing one perfect shot|Snow's due at the whistle. Catch the first flakes or wire up the captain's team lights?
Catch the final snowfall|Snow shot|Players invisible. Looks like an expensive holiday card.
Connect the portrait lights|String lights|Everyone visible. The sub's gloves stole the show.
My hands went numb. Lucky I didn't reverse the score.|A note inside the gloves said “Remember the sub.”
Formation held, latte hot. Snow hid the team in a holiday card. Only the scorekeeper remembered who warmed the gloves.|A crooked snowman appeared under the scoreboard. Two mismatched gloves were the uniform the team left it.|A tie, but a first action shot for the sub. The team lights caught the scorekeeper still wearing those borrowed gloves.`,
// 44
`The Plane in the Envelope|Students helped design an admission package that included a delicate paper-cut airplane.
Senior paper artist fond of fine lines|One square on the wing. I want every window cut out. The welcome team thinks one fold will tear it.
Finish the window pattern|Cutout wing|Light shines through. Now every plane needs padding for mailing.
Draw windows with angled light|Wing projection|Paper still strong. Hold it to the sun and count the windows.
Creases everywhere. It flew so far, though.|Envelope returned intact! One more original for the show.
Arrival volunteer obsessed with punctuality|Everyone's arriving at once. Three gift crates to the nearest hall or one to each stop?
Serve the nearest desk first|Welcome cabin|First desk closed early. The far stop started borrowing envelopes.
Share gifts across three stops|Welcome pack|One extra cart trip. All three issued their first boarding passes.
Delicate paper! I padded every plane with a student handbook.|No worries about bent corners. The shuttle can leave early.
First-year collector torn about flying|One flight down an envelope runway? Our senior wants complete sets for the exhibition.
Launch on a dorm circuit|Maiden flight|I outran the plane. I'll remember those creases forever.
Return the intact plane|Unfolded wing|No test flight. First donor to next year's welcome show!
Last stop. Even the name was filled in on my borrowed envelope.|Stock at every stop. Finally got my own plane.
Windows let in light. Nearby gifts vanished. A borrowed envelope at the far stop bore one perfect test-flight crease.|Beneath the last welcome table lay a paper wing. It went between the pages of next year's handbook.|Sunlight filled the windows. Three stops issued boarding passes. An unflown plane became the first exhibit.`,
// 45
`Takeoff in the Rain|Rain didn't stop a student origami gathering. Students folded ideas and feelings into planes, shared them and launched together.
Wing folder who hates missing a breeze|All the Watermelon Seeds are here. One gust left. The card writer needs one more sentence.
Sprint into the wind|Running takeoff|Long flight. That sentence never left the pen.
Wait under the eaves|Rain route|The ink dried. The wind dropped. Every plane had a destination.
Spotlights caught every crease. My fingers froze.|Lights clear of puddles. A dry runway at last!
Quiet journal artist slow to open up|I'd fill this sheet with my week. The exhibition crew wants space for visitors.
Sit and finish the page|Long letter|Barely room for a period. Nowhere for the label.
Save half and fold a seed|Seed fold|Thoughts tucked into a crease. Space for a reply.
Missed the first gust halfway through goodbye.|Those minutes you waited under cover let me finish.
Exhibit lead turning scraps into stars|I want every plane in the case glowing. Outside they need lights to find their way.
Direct light inside the case|Wing highlights|Every plane looks airborne. People outside are collecting them in the dark.
Wire runway lights first|Paper runway|One corner of sky missing. Everyone can see the next step.
Page full. Label on the cabinet door.|Three replies already on that blank side.
Long flights. Letters filled the label space. The case shone like noon while collectors felt their way outside.|After the rain, paper drifted back through a window. The writing had blurred. A tiny watermelon seed nestled in a fold.|The wind eased. Every plane had a destination. Visitors followed runway lights and wrote replies beside the folds.`,
// 46
`Pass the Baton, Share the Load|Over forty dorm rooms fielded roommate teams at a Liangxiang sports day.
Dorm leader who starts with a checklist|Props due. I'd send our steadiest mover straight through. My roommates want one leg each.
Push straight to the field|Dorm prop cart|Checked in on time. Those waiting halfway are still stretching.
Split the load equally|Relay duties|Took longer. Every name finally got a job on the door chart.
Only my hand made the photo. My full name made the checklist.|We all cracked up when the photographer ran into frame.
Anchor runner afraid of a wasted trip|I want another practice lap. The photographer needs help checking camera angles.
Run one more lap|Anchor practice|Finally nailed the last bend. The photographer carried two stands alone.
Find my photo partner|Finish angle|Gave up practice. The whole room got the best spot.
Waited halfway for half an hour. The cart finished before me.|One leg of my own. Now I know what starting together feels like.
Optics club photographer obsessed with motion blur|Finish sprint or self-timer? I can't miss the dorm photo four years running.
Catch the sprint|Finish snapshot|Perfect speed blur. Surprise appearance by the hand holding our checklist.
Set the timer for everyone|Timer shot|Shutter clicked as I ran in. Nobody cropped out.
Two stands alone. Thank goodness for levers.|Subu checked the angle. Room for every roommate.
One mover, one smooth last bend. The checklist hand came out sharp. The camera hand missed another photograph.|A new row appeared on the duty chart outside. Whoever takes the next photo gets first pick of position.|Everyone took a leg. The photographer got a spot too. The last roommate squeezed in just as the timer rang.`,
// 47
`Three Minutes Under Canvas|Colorful club tents hosted calligraphy, performances and student films. This slice of campus life is fictional.
Calligraphy host with a long scroll|One table left in the recruitment tent. I'd unroll the scroll. Film club needs projector space.
Stretch the scroll end to end|Long scroll|A line of spectators. Projector still boxed.
Divide space among clubs|Stall tabletop|One character each. Enough to spell our club names together.
Those flashing lights turned my last straight stroke into a wave.|Warm light on the scroll. You can tell the ink tones apart.
Film editor who treasures every shot|Three minutes. I want a close-up of every tent. Our final performer fears losing the curtain call.
Film every tent|Colorful close-ups|Last orange tent captured. Two seconds for bows.
Cut a shorter version indoors|Short film credits|Two transitions gone. Full curtain call restored.
No table. My first projection screen was my white jacket.|Half a table fit the projector. I even filmed the calligrapher's hands.
Stage lighting designer who improvises|One cue left to rehearse. Full lighting finale or save one lamp for live calligraphy?
Rehearse a full light show|Tent lights|The audience waved with the lights. The last ink strokes waved too.
Wire the stall reading lamp|Writing lamp|Three quiet seconds in the finale. Everyone saw whose name was on the scroll.
Two seconds to bow? Even waving takes practice at that speed.|The short cut gave me time for my first unhurried bow.
The scroll covered the table. Orange canvas made the last shot. Two seconds of bows and lights so dazzling the artist couldn't read the strokes.|Tents down, someone drew the three-minute show as a storyboard. The last frame awaited a new member's first stroke.|One character each. The whole curtain call back on film. In three quiet seconds everyone could read the club name they'd written together.`,
// 48
`Corn From the Sky|Student reporters saw diners taste new corn varieties from a research station. Some couldn't believe it was free.
Tasting host louder than the megaphone|First batch ready! I'd call diners while it's hot. The field crew's still on the way.
Try today's special first|First tasting|Instant crowd. The field crew missed the steam.
Save samples for every group|Tasting portions|Shorter pieces. Now we can all compare textures.
That full-page photo enlarged the kernel on my cheek too.|The crew saw your map. Nothing left of batch two.
Farm machinery recorder who measures everything|I want every furrow mapped. The reporter just wants the fastest basket route.
Connect every demo irrigation line|Demo pipes|Detailed map. The reporter asked which arrow means lunch.
Draw the shortest cart route|Basket route|A few edges missing. The photographer caught the corn coming out.
After fieldwork I found a neat pile of bare cobs.|My little piece was sweetest. I even wrote a tasting card.
Reporter who always carries a spoon|That first bite would make a great cover. The host wants directions out before batch two.
Catch the first bite|Tasting headline|Lively shot. First comment, “Where do I get some?”
Take the news to the canteen|Second batch alert|Missed the cover. Everyone from the fields got fed.
Nearly mistook the valve symbol for the start of the line.|The cart outran me. At least I followed the right path.
A mob around batch one. Every furrow mapped. The headline captured one delicious bite. Every comment asked for directions.|Clearing baskets, a reporter found a flattened strand of corn silk. Pressed into field notes, it became the next story's opening.|Shorter cobs, shorter delivery route. Everyone from the fields arrived as the second lid lifted.`,
// 49
`The Fuzzy Mystery Box|Research crops reached student tables through tastings, including kiwifruit with different flesh colors.
Orchard guide who sniffs before tasting|First bite with eyes shut? The color collector says the best moment is the first cut.
Judge by taste first|Tasting sheet|A page of sweet and sour notes. No whole fruit left to photograph.
Set the lights before slicing|Slice lighting|Beautiful colors captured. Two minutes of hungry faces around the table.
So crowded we passed tasting sheets hand to hand.|With three lines I could finally hear “sweet” or “sour.”
Swatch collector carrying a rainbow of paper|I want a wall of colorful slices. The sample crew needs room for three trays.
Stitch a three-color wall|Fruit palette|Instant selfie spot. Trays still queuing outside.
Push the case against the wall|Slice display|One less row of colors. All three trays fit.
My slice photos show spoons. Everyone ate too fast.|Fill lighting finally gave yellow and green separate codes.
Tasting captain who always offers seconds|My roommates want to race the bell to the stand. I could slow down and admit three groups in order.
Sprint around the field|Tasting dash|First wave fed. Almost impossible to hear the guide.
Divide three time slots evenly|Tasting tickets|Everyone heard the fruit's story. My roommates got a taste too.
Photo wall inside. Fruit distribution outside.|Three trays through the door. I saved you the middle portion.
Sweet and sour filled the forms. Crowds packed the swatch wall. The bell drowned out the guide before a single tray made it inside.|A riddle appeared behind a swatch. Tomorrow the guide closes their eyes and guesses which fruit a roommate saved.|Slices photographed, swatches moved aside. Three groups, three trays. Even the last arrivals heard where the fruit came from.`,
// 50
`Last Shot of the Blossom Stream|A cherry blossom livestream combined stars, blossoms, fan dancing and martial arts. Students rehearsed between classes.
Fan dance lead turning on every light cue|One live camera. I'd fill the screen with fans. The star crew wants the sky above the branches.
Freeze a row of fans|Fan close-up|Fans in the opening. One corner of treetop for the stars.
Clear a beam for the sky|Treetop shot|Smaller fans. One caught a star as it opened.
Credits rushed. I barely got my fan half shut.|Your curtain call message came just in time. I even got the back row.
Night science speaker who'd number streetlights|Use every light for stars and martial arts loses its waiting area. Drop a line from the Dipper?
Light the entire star map|Projected sky|Viewers recognized the stars. Performers crouched in a row beneath them.
Tidy the side-stage wiring|Stage cables|One dark corner clear. Enough room to enter.
One corner of treetop? I'll shrink the sky.|That star grew right out of the fan ribs. Tonight's talk sorted.
Quiet martial arts stagehand who knows every mark|Practice my steps once more or run over and invite the dancers for a group bow?
Drill one lap on the field|Footwork drill|Hit my marks. The stream ended before the back row gathered.
Bring the lead the live cue|Curtain call notice|Nobody missed the final shot. Even a little sky fit.
Crouched under the Dipper till my legs went numb.|Side stage clear. Everyone followed the cable to their mark.
Fans filled the opening. The Dipper lit up. The last performer hit the cue, but the camera cut before everyone lined up.|Replay paused on an open fan. A viewer arranged comments into seven stars. Cast and crew claimed their spots beneath them.|A fan caught a star. Performers waited in shadow. At the final bow both the Dipper and the back row made the frame.`,
// 51
`The Forest's Last Glow Stick|Students and staff joined a glow run that opened with student club performances.
Pace leader drawn to shady paths|Three bends on the prettiest trail. Rookies with glow sticks might fall behind. Speed or keep the tail in sight?
Sprint a full lap|Forest timer|Personal record! Lights scattered behind me.
Mark a gentler route for rookies|Forest route|Half a lap slower. One long string of lights.
Striking stage photo. Where's the back of the pack?|That glow followed the last runner like a thread through the forest.
Optics rookie with a bag of cable ties|I want a changing wall of light at the finish. The photo club has one glow stick for the back.
Light the entire finish wall|Finish light wall|Cheers at the line. Anxious photographers clutching one stick.
Split glow sticks three ways|Glow sticks|Quieter finish. Every bend lit.
So spread out I didn't know where to point the lights.|Your line of runners lit itself. Saved a lot of cable ties.
Night photographer slower than the runners|Opening stage or last runner? One shot. The captain says someone's first finish matters more than winning.
Catch the stage blackout|Final stage shot|Front page. One first-time finisher's smile missing.
Reflect light toward the back|Finish portrait|The last runner said he'd never known he could glow too.
One stick. I had to run alongside to get a shot.|Light at every bend. I could stroll without losing the last runner.
Another record. The light wall and stage made the front page. The lone glow stick at the back returned long after the crowd left.|Three bends, three different paces. The club circled glow sticks around next year's meeting place for first-timers.|Three bright bends, one continuous line. No champion in the last picture. Just a smile after a first full run.`,
// 52
`Fold Up the City Before Graduation|A student spent eight months hand-drawing campus maps to give graduates a place to keep their memories.
Geoscience sketcher who never tears out pages|They say our campus holds a whole city. I want a full page for Geology Palace. The shuttle crew needs a folding map.
Stitch every palace detail|Palace sketch|Every column present. Fold it and the bus stop disappears.
Draw shuttle connections first|Transfer foldout|One tiny building icon. Now you can change buses all the way back to it.
Six pieces of map. I needed the whole table.|When the maps fitted together I realized a city really can fit in a pocket.
Shuttle regular with perfect stop announcements|I want every stop on the script. The photo collector needs a column for graduates living away.
Copy every stop in the library|Shuttle script|No stop missing. Photos the size of thumbnails.
Share the page across three classes|Alumni layout|Major stops named, minor ones dots. Room for everyone's younger face.
A column hid the stop. Announcing it took a whole explanation.|Drawing routes first saved us. Every transfer clear of the folds.
Graduation photo collector dreading goodbyes|Separate campus mailings cost less. The artist wants to hold every memory in one long scroll.
Make campus postcards|Campus postcards|Everyone got a familiar corner. We'll need tables to put them together.
Mail the whole foldout by hand|Graduation scroll|One last fold. The whole city slipped into an envelope.
Stop names packed so tight I needed a magnifier to find the portraits.|Three open columns. Even the visiting graduate got a picture in.
Every palace column, every shuttle stop. Graduates each received one corner. Reassembly would take several borrowed tables.|Graduates traced the folds into a new shuttle route. Each new portrait in the mail added a stop for another city.|The palace became an icon. Little stops became dots. One last fold tucked the city and all those young faces into an envelope.`,
]
// The schedule concatenates the first clause of each role with 值班.
// A first-year can play different roles in different stories, but identical
// Chinese shift labels must resolve to the same text in a shared timetable.
const duties=`Bike club|Architecture|Campus paper
Fashion studio|Class rep|Yearbook
Civil engineering|Food stall|Oral history
Sketch club|Hanfu modeling|Museum
Student news|Lead reading|Dorm recording
First-year|Gown rental|Livestream
Choir|Guitar|Song requests
Hike leader|Logistics|Map club
Robotics team|Smart car|Sports photography
Math club|Skating coach|Graduating senior
Admissions|Chemistry demos|Photo assistance
First-year|College residence|Illustration
Gallery|Exchange student|Subtitles
Rowing team|Cox|Riverside photography
Mural painting|Graduating senior|Marine judging
Red cap guide|Photo volunteer|Shift planning
First-year|Lecture hall|Woodworking
Star photography|Astronomy guide|Tent check
Craft stall|Chess table|Sachet stall
Calligraphy club|Out-of-town student|Student reporter
Work crew|Seasonal observation|Postcard art
Art volunteer|Translation review|Photo club lead
Pattern design|Textile lab|Magazine photography
Pastry club|Exchange student|Student reporter
Night run lead|Data crew|Night photography
Northern student|Tea club|Map design
Bird protection|Puzzle booth|Bird photography
Drama director|Marine guide|Canteen tasting
Film photography|Dental poetry|Art framing
Mechanics rep|Study room|Graduation album
Merch booth|Welcome guide|Campus cartoons
Model boats|Class mail|Night photo club
Student reporter|Page layout|Editorial desk
Photo club|Materials lab|Orienteering
Alumni paddling|Drum practice|Timekeeping
Model building|Transit club|Model lighting
Graduate design|Wayfinding|Gallery photography
Planning group|Garden art|Field recording
Bird listening|Architecture volunteer|Campus radio
Banquet chef|Energy club|Table runner design
Campus paper|Site maintenance|Senior class rep
Leaf club|Energy photography|Run reporting
Railway club|Class rep|Metallurgy band
Snowball captain|Reserve team|Scorekeeping
Paper cutting|Arrival desk|First-year collector
Paper planes|Journaling|Exhibit setup
Dorm leader|Relay anchor|Optics photography
Calligraphy stall|Film editing|Stage lighting
Tasting booth|Farm equipment|Student reporter
Orchard guide|Color samples|Tasting lead
Fan dance|Science talks|Martial arts crew
Pace leader|Optics club|Night photo volunteer
Geoscience sketches|Bus route|Graduation photos`.split('\n')
const scenes=[...branchA,...branchB]
function fields(scene,id){
 return [scene.theme,scene.inspiration,
   ...scene.cast.flatMap(([,role,,opening,A,B,first,second])=>[
     role,opening,A[0],A[2],A[3],B[0],B[2],B[3],first,second
   ]),...endings[id]]
}
if(english.length!==scenes.length||endings.length!==scenes.length||duties.length!==scenes.length)throw Error('Incomplete English story set')
export const branch=Object.fromEntries(english.flatMap((row,id)=>{
 const keys=fields(scenes[id],id)
 const lines=row.split(/[|\n]/)
 if(keys.length!==lines.length)throw Error('Mismatched English story '+id)
 const shifts=duties[id].split('|')
 return [...keys.map((key,i)=>[key,lines[i]]),...scenes[id].cast.map((v,i)=>[v[1].split('，')[0]+'值班',shifts[i]+' shift'])]
}))
