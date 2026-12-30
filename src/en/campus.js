// The passport ID is also the permanent key used by the maps, NPCs and saves.
// Keep the original string keys in one place so a name on a sign, in a quiz,
// or in a message always points to the same in-game landmark.
import {sites,parks,regions} from '../atlas.js'
import {academics} from '../academics.js'
import {tours} from '../tours.js'
import {details} from '../details.js'
import {searchTerms} from '../school-keys.js'
import {campusName} from '../school-plan.js'
import {jacketNames} from '../actors.js'
import {courses} from '../data.js'

export const campus=Object.create(null)
const put=(key,value)=>{
 if(key?.length>1&&value&&key!==value)campus[key]??=value
}
const rows=s=>s.trim().split('\n').map(line=>line.split('|'))
const fields=(keys,values)=>keys.forEach((key,i)=>put(key,values[i]))

fields(regions.map(a=>a[0]),['Beijing & Tianjin','Northern Pines','Jiangnan Academies','Western Hills','Yangtze Valley','Lingnan Bay','Innovation Harbor'])
fields(parks,['Central Garden','EarthOline Hall','Mirror Marsh','Kite Lawn','Dawn Run Park','Palm Beach','Bay Park','Sunset Pier'])
Object.assign(campus,{
 '楼群环路':'Campus Loop','公共绿地':'Public Parks','公园休息点':'Park Rest Stop',
 '外号':'Nickname','校园称呼':'Campus slang','简写':'Short name','梗改编':'Inspired by a campus joke',
 '图书馆 / 钟楼「薯塔」':'Library / Spiral Spud Tower','钟楼 · 薯塔':'Clock Tower · Spiral Spud',
 '薯塔观景层':'Spiral Spud Lookout','薯塔广场':'Spiral Spud Plaza','钟塔广场':'Clock Tower Plaza',
 '薯塔':'Spiral Spud Tower','龙岗活动大':'Longgang Social Club','港岛':'Hong Kong Island',
 '一勺池':'Spoon Pond','丽娃河':'Liwa River','未名湖':'Weiming Lake','芙蓉湖':'Lotus Lake',
 '马蹄湖':'Horseshoe Lake','樱花大道':'Cherry Blossom Walk','求是大讲堂':'Qiushi Lecture Hall',
 '飞行器展陈':'Aircraft Gallery','天文馆':'Planetarium','拱门':'Archway','航空馆':'Aviation Hall',
 '西迁':'The Move West','纪念亭':'Memorial Pavilion','旋风薯塔':'Spiral Fries','百万大道':'Million Avenue',
 '骆驼驾驶证':'Camel License','犀利人':'Sharp Minds','西瓜籽':'Melon Seeds','裤子大':'Baggy Pants Tech',
 '五道口职院':'Wudaokou Trades','五道口职业技术学校':'Wudaokou Trade School','七里台职业技术学院':'Qilitai Trade School',
 '鹿克斯':'Lukes','三墩':'Sandun','圆明园文理学院':'Yuanmingyuan Arts & Sciences','山城':'Hill City',
 '港中大':'Ma Liu Shui Hall','小夏':'Little Xia','南哪':'Nan Who?','车大':'Wheels U','成电':'Chengdian',
 '港中大深圳':'Longgang Spiral Hall','港中文深圳':'Longgang Spiral Hall','钟楼':'Clock Tower','钟塔':'Clock Tower',
 '虎溪':'Huxi','每羊':'Every Sheep','西丽':'Xili','港科':'Stress Relief Hall','港科广':'Red Bird Hall','南七':'Nanqi',
 '薯塔钟楼':'Spiral Spud Tower','银河':'Yinhe','水院':'Water Court','清水湾':'Clear Water Bay','独墅湖':'Dushu Lake',
 '樱顶':'Cherry Hill','鼓楼':'Gulou','四牌楼':'Sipailou','水木园':'Shuimu Garden','书山':'Shushan','岭南':'Lingnan'
})

// Sign, landmark, campus, campus nickname, short nickname, old search nicknames.
const names=rows(`
Wudaokou|Second Gate|Shuimu Garden|Wudaokou Trade School|Wudaokou|Wudaokou Trade School|Wudaokou
Wushan Tech|Wushan Stone Archway|Wushan Campus|Wushan Township Tech|Wushan Tech|Wushan Hill Climbing Institute|Wushan Climbers
Crew No. 1|Siping Road Library|Siping Road Campus|Shanghai Construction Crew No. 1|Crew No. 1|Siping Road School of Big Appetites|Siping Foodies
Qilitai|Peiyang Memorial Pavilion|Weijin Road Campus|Qilitai Trade School|Qilitai|Crabapple Tech|Crabapple Tech
Jishuitan|Jingshi Hall|Haidian Campus|Jishuitan Teachers College|Jishuitan|Xiaoxitian School of Overtime Teaching|Overtime Teachers
Con U|Main Building|Main Grounds|Con U|Con U|Pok Fu Lam School of Magic|Pok Fu Lam
Fawn|Mingde Hall|Haidian Campus|Deer U|Deer U|Spoon Pond School of Slacking Off|Spoon Pond Slackers
Laoheshan|Zhijiang Clock Tower|Zhijiang Campus|Laoheshan Trade School|Laoheshan|Laoheshan School of Switching Majors|Laoheshan
South Lake Tech|Hanqing Auditorium|South Lake Campus|Shenyang South Lake Trade School|South Lake Tech|South Lake Auto Check-In College|Auto Check-In
Zhongguancun Arts & Sciences|Boya Pagoda|Yan Garden|Zhongguancun College of Applied Arts and Sciences|Zhongguancun Arts & Sciences|Tower, Lake & Library College|Tower, Lake and What?
Balitai|Balitai Main Hall|Balitai Campus|Some Liberal Arts College in Balitai|Balitai|Balitai School of Stand-Up Duos|Balitai Comedy
Ma Liu Shui|Pavilion of Harmony|Sha Tin Campus|Ma Liu Shui Night School|Ma Liu Shui|Sha Tin Mountaineering School|Sha Tin Climbers
Kundu|Lake Pavilion|Kunshan Campus|Kundu|Kundu|Yangcheng Lake Bilingual Crab College|Bilingual Crabs
Hongmei|Liwa Riverside Book Café|North Zhongshan Road Campus|Hongmei Teachers College|Hongmei Teachers|Liwa River School of Romance|Liwa River
Shrimp|Jiannan Auditorium|Siming Campus|Shrimp U|Shrimp U|Baicheng Beach Resort College|Beach Resort
Luojia|Old Library|Luojia Hill Campus|Luojia Hill Trade School|Luojia Trades|Luojia Hill Cherry Blossom Tour School|Blossom Guides
Yuelu Academy|Yuelu Academy|Yuelu Hill Campus|College of the Yuelu Hill Park Service|Yuelu Park College|Yuelu Academy of Ancient 8 a.m. Classes|Ancient 8 a.m. Classes
Jiuxiang River|North Hall|Gulou Campus|Jiuxiang River College of Arts and Sciences|Jiuxiang River|Gulou School of All-Night Stargazing|Gulou Stargazers
Jiulong Lake|Sipailou Auditorium|Sipailou Campus|Jiulong Lake Wildlife Park|Jiulong Lake|Sipailou All-Night Drafting School|All-Night Drafting
Qingshuihe|Qingshuihe Library|Qingshuihe Campus|Qingshuihe People's Park|Qingshuihe Park|Qingshuihe School of PC Repair|Qingshuihe PC Repair
Donglu|Huize Hall|Donglu Campus|Donglu Garden|Donglu Garden|Green Lake Squirrel Care College|Green Lake Squirrels
Punchbag|Old Hongjialou Hall|Hongjialou Campus|Punchbag|Punchbag|Honglou Pancake Archaeology School|Pancake Archaeology
Su Daqiang|Tiancizhuang Clock Tower|Tiancizhuang Campus|Su Daqiang|Su Daqiang|Tiancizhuang Wedding Photography School|Wedding Photos
Weigongcun|Grand Auditorium|Haidian Campus|Weigongcun Halal Catering School|Weigongcun Catering|Weigongcun School of Multilingual Chatter|Multilingual Chatter
Longgang Spiral|Shushan Library|Longgang Campus|Longgang Social Club|Longgang Events|Longgang Spiral Spud College|Longgang Spiral
Twin Ducks|Swasey Hall|Guangzhou South Campus|Twin Duck Mountain College|Twin Duck Mountain|Twin Duck Mountain College|Twin Duck Mountain
Cricket|Huxi Library|Huxi Campus|Bug U|Bug U|Huxi School of Goose Management|Goose Management
Every Sheep|Yushan Fisheries Hall|Yushan Campus|Royal Order of Every Sheep|Every Sheep|Yushan Seafood Institute|Seafood Studies
Moziqiao|Huaxi Clock Tower|Huaxi Campus|Moziqiao Trade School|Moziqiao|Huaxi Hot Pot Dental School|Hot Pot Dentistry
Lingshui Creek|Lingxi Library|Lingshui Campus|Lingshui Creek Trade School|Lingshui Creek|Lingshui School of Flying Bricks|Flying Bricks
Xiaguanying|Kunlun Hall|Yuzhong Campus|Xiaguanying Town College|Xiaguanying|Yuzhong School of Windblown Hair|Windblown Hair
Minhang Wilds|Xuhui Old Library|Xuhui Campus|The Minhang Wilds|Minhang Wilds|Xuhui School of Landlocked Shipbuilding|Landlocked Ships
Lychee Grove|Yidan Library|Xili Campus|Lychee Grove|Lychee Grove|Xili Lake Duck Counting College|Xili Duck Counters
Zhangjiang|Library|Zhangjiang Campus|Zhangjiang Survival Guide|Zhangjiang Survival|Zhangjiang Institute of Sleepless Labs|Sleepless Labs
Stress Relief|Red Bird Sundial Plaza|Clear Water Bay Campus|School of Stress and Tension|Stress & Tension|Clear Water Bay School of Sea-View Study|Sea-View Study
Red Bird|Red Bird Plaza|Nansha Campus|Red Bird Workshop|Red Bird Workshop|Nansha Red Bird Transfer College|Red Bird Transfers
Hung Hom|Jockey Club Innovation Tower|Hung Hom Campus|Hung Hom Trade School|Hung Hom Trades|Hung Hom School of Redundant Rulers|Redundant Rulers
Sharp|Central Building|Suzhou Campus|The Sharp Society|Sharp Society|Dushu Lake College of Taihu Stones|Taihu Stone
Nottingduck|Centre for Sustainable Energy Technologies|Ningbo Campus|Nottingduck|Nottingduck|Ningbo Lantern Language College|Lantern Languages
Yungu Magic|Yungu Academic Ring|Yungu Campus|Yungu School of Magic|Yungu Magic|Yungu Institute of Going in Circles|Going in Circles
Wujiaochang|Guanghua Towers|Handan Campus|Wujiaochang Secretarial School|Wujiaochang Secretaries|Wujiaochang Secretarial School|Wujiaochang
Shapocun|Westward Migration Museum|Xingqing Campus|Shapocun Trade School|Shapocun|Xingqing Park Boiler College|Xingqing Boilers
Zuojialong|Xiaoxiang Campus Library|Xiaoxiang Campus|Zuo Tech|Zuo Tech|Shenghua Village Railway College|Shenghua Rail
St. Majiagou|Campus One Main Hall|Campus One|St. Majiagou Trade School|St. Majiagou|Ice City Rocket Welding School|Ice City Rockets
Paper Plane|Aerospace Museum|Xueyuan Road Campus|Xueyuan Road Model Aircraft Workshop|Model Aircraft Workshop|Xueyuan Road Traffic Jam Institute|Traffic Jam Studies
Watermelon|Chang'an Floating Library|Chang'an Campus|Watermelon U|Watermelon U|Chang'an School of Handmade Aircraft|Handmade Aircraft
Liangxiang|Liangxiang Library|Liangxiang Campus|Liangxiang Institute of Technology|Liangxiang Tech|Liangxiang School of Lens Grinding|Lens Grinding
Sifangping|Campus Gate|Campus Discovery Zone|Sifangping Trade School|Sifangping|Yinhe Homework Supercomputing School|Yinhe Computing
Haidian Farm|West Campus Main Hall|West Campus|Haidian Pig Breeding Farm|Haidian Breeding Farm|Malianwa School of Farming|Malianwa
Big Spender|Teaching Block 3|North Campus|Northwest College of Big-Spending Farmers|Big-Spending Farmers|Yangling Trade School of Digging|Yangling Diggers
Nanqi|Library Tower|East Campus|Nanqi Tech|Nanqi Tech|Nanqi Tech|Nanqi Tech
Forest 1037|Optics Valley Arena|Main Campus|Forest No. 1037|Forest 1037|Yujia Hill Forest College|Forest College
Changchun Loop|Geology Palace|Chaoyang Campus|The Changchun Encirclement|Changchun Loop|Changchun Chain of Campuses|Campus Chain
`)
sites.forEach((site,i)=>{
 const [sign,landmark,grounds,...aliases]=names[i]
 const label=sign+' Hall'
 put(site.school,label)
 put(site.short,i===9?'Zhongguancun Hall':i===51?'Forest Hall':label)
 put(site.name,landmark)
 put(campusName[i],grounds)
 fields(searchTerms[i].slice(2,6),aliases)
})
// Background, overheard line and the detail to look for in the 3D model.
const stories=rows(`
Students play down their school by calling it the local trade school. People actually turn up with bikes to fix.|Came here to fix bikes. My senior project is a triumphal arch for one.|Two smaller arches flank the tall central one. Walk through the white columns and turn around to see the stepped lintel.
A grand engineering school gets a modest new name from its neighborhood.|Wushan Township just wrote to ask if we could mail them the archway.|Two rows of stone pillars step down from the center, each with a carved top. Try riding through the middle.
The civil engineers and architects are so well known that everyone just calls them a construction crew.|First day on the job. My supervisor sent me to survey the lunch line.|Look behind the cherry trees for a curved glass entrance, a white canopy and horizontal sunshades.
The neighbors at Balitai coined this name. Both sides love poking fun at each other's majors.|Balitai says all we do is fix boilers. Anyway, their tea's hot now.|Walk around the pavilion to see an arch on each side. Look up for the small round windows.
The nickname borrows the neighborhood's name and a common shorthand for teachers college.|The bell stopped ringing ages ago. Our student teacher still has one last point.|White window frames break up gray walls. Find the vertical inscription on the corner and the tiers of eaves above it.
A Cantonese pun gave the place its nickname. The Latin lettering over the entrance inspired a few legends of its own.|A senior said there was a U missing from the gate. I spent all afternoon with a magnifying glass.|A pale colonnade links the red brick façades. The clock tower and two corner pavilions stand out against the sky.
Say the school's English initials aloud and students hear a little deer. They also call Spoon Pond a sea.|Want to hit the beach? It's two steps away. Leave the board at home.|A band of curved windows ends at the Mingde Hall sign. Look for a red grid on the other side.
A hill-climbing joke from Yuquan has made its way to Zhijiang, along with a forum code for treating friends to dinner.|The group chat said BG tonight. I brought a background. My friend brought a wallet.|A brick-red clock tower stands at the far end of the lawn. The low wings make its clock face stand out.
Engineering students by South Lake like to make their school sound like a local trade school.|I study automation. My roommate still has to wake me up manually for my eight o'clock.|A cylinder wraps around the auditorium. Walk along its curve to the full-height glass entrance.
Students introduce themselves by the neighborhood. In Chinese, “tower, lake, library” also sounds like “a total mess.”|Found the tower. Found the lake. How am I back at the library again?|Follow the shore and look up at the tapering octagonal pagoda. Can you count all thirteen tiers of eaves?
Qilitai's comeback was to call this a liberal arts school. Try telling that to the chemists.|Qilitai addressed the letter to “Some Liberal Arts College.” It still reached the chemistry lab.|A long, low teaching block rises in steps toward a small central tower with a flagpole.
A hillside address and late study hours inspired the night school joke. The climb to class is a favorite topic too.|Two centimeters apart on the map. Half a mountain apart on foot.|Let the trees frame the view. Stand by the pond until the water seems to meet the sky.
Students use a two-syllable nickname. Some also report a regular duck race on the water at dusk.|The ducks cross the courtyard in thirty seconds. I have to walk all the way around to class.|White canopies open like petals by the water. Their curved roofs meet on slender columns in front of a glass wall.
The nickname came from the Minhang campus. By the Liwa River, it doubles as an invitation to a mixer.|I gave a practice lesson by the Liwa River. Two waterbirds took the front row.|The low book café has a long roof and closely spaced window frames. Follow the outside gallery along the water.
Swap the first syllable of the school's nickname for a word that sounds the same and you get seafood.|Day one of marine science and my roommates want to know how long to steam shrimp.|Above the broad steps, pale yellow walls meet red window frames and the upturned roofs of southern Fujian.
Even students got tired of saying “Luojia Hill Vocational and Technical Training Institute.”|Dorm to class takes three minutes. In blossom season it's an hour if you lead a tour.|Green tiled roofs lead to a many-sided central hall. Look for a dome peeking above the ridges.
The academy borders a scenic park. The running joke is that the park service runs the school too.|More tourists asked me for directions than students signed up for class. I spent half a day as a guide.|Follow the porch into the academy. Look for dark timber columns, white walls, plaques and paired inscriptions.
The name comes from a river near Xianlin. Upperclassmen brought the joke over to Gulou.|When I say I study astronomy by the Jiuxiang River, everyone asks if I can fish out the moon.|A square tower rises between ivy-covered wings with gray pitched roofs. The red star at the top is a handy landmark.
The animals at Jiulong Lake inspired the nickname. Here they've made it into a design studio at Sipailou.|My client has four paws and insists on a sunny spot for naps.|Look beyond the colonnade and triangular pediment for a green dome on a tall drum lined with windows.
When the ginkgos turn gold, students start calling campus a public park.|The path's covered in gold. There's a photography tour lined up outside the computer lab.|The building folds around a courtyard. Tall windows alternate with narrow horizontal ones beneath hidden skylights.
Locals call the old campus Donglu Garden. The 95 steps to Huize Hall even appear on the crest.|Every time I get to step 93, someone starts coming down backwards.|From the bottom step, look up at the pale columns and triangular portico. Light trim divides the warm walls on either side.
Students turned a pun on the school's initials into a nickname for themselves.|The punchbag that came with my boxing gloves goes to a different campus.|Look through the trees for dormer windows in a red roof and a round opening above the central gable.
Even the admissions team has joined in on this sound-alike joke.|My roommate wants to knit Su Daqiang a scarf. Still measuring the clock tower.|Three tiers of arches rise up the red brick façade. Cross the forecourt for a view of the clock above the yellow tiles.
Students talk up the dining hall so much that visitors might mistake this for a catering school.|No flyers at the club fair. Just a guide to the shortest lunch lines.|Symmetrical red and white gables, dark eaves and decorative bands draw you toward the main entrance.
There are enough extracurriculars to give the campus a nickname. The clock tower has one too. Think spiral fries.|I was counting the fourteenth tier when my roommate asked if I wanted chili on my fries.|The square reading room projects over its base. Long bands of dark windows face the water court.
The English school name sounds a little like a city in the northeast. Students from both Twin Duck Mountains have met at orientation.|The name sounds northern. The two ducks in the dining hall insist on speaking Cantonese.|Two pointed towers flank the central colonnade. From the lawn you can see the round windows on both towers.
Students swapped one character in the school's name for “bug.” The black swans at Huxi still steal the show.|The sign says bugs. The geese are the ones checking IDs.|Red fins run from ground to roof. From an angle they almost hide the glass.
Take the water strokes out of the Chinese characters for “ocean” and you're left with “every sheep.”|Six drops of water gone and the fisheries hall nearly switched to sheep farming.|Heavy brick walls frame a round arch. Look up for matching arched windows and a pointed gable.
The name comes from the Wangjiang neighborhood. The Huaxi students have picked up the joke.|I said “Millstone Bridge” and the dentistry students immediately checked my molars.|Golden ginkgos surround a red tower with a pale clock face and dark, upturned eaves.
A local name inspired the nickname. Another joke calls the school a training ground for professional movers.|Three years of mechanics and I finally get to supervise my roommates moving a bookshelf.|A huge red brick frame encloses the dark glass entrance. Low wings extend to either side.
The Yuzhong campus took its nickname from its town. Camel licenses even made it into the gift shop.|My driving test includes backing a camel into a parking space. The camel has opted out.|A stone-colored frame surrounds the entrance. Pause halfway up the broad staircase to read the inscription.
Alumni remember when Minhang felt like the wilderness. You'll hear the story in Xuhui too.|One photo in the yearbook is all grass. The caption says “Future lecture hall.”|Pale window surrounds contrast with warm brick. A pointed gable, slender columns and a balcony line up in the center.
A nickname for the dorm district became the name of the whole campus here.|Every walk from Lychee Grove to class is a new shortest-path problem.|Narrow irregular openings cut into red walls. Stand at the corner to see where the red surface meets a wall of glass.
The name nods to Zhangjiang and a student-written survival guide for first-years.|First lecture, set up the software. By finals my laptop recognized me.|Slender columns support a glass box. A pale wing reaches out toward the pond.
Students read the S and T in UST as Stress and Tension. Here they get a little relief.|Finally got a seat with a sea view. Had to close the blinds to see my screen.|Walk through the curved buildings to the center. Watch the sculpture's pointed tip and crescent change shape as you move.
An admissions gift box included a build-it-yourself Red Bird Plaza. That's where the name comes from.|Everyone else could read their acceptance letter right away. I had to assemble a plaza first.|A glass walkway spans two wings above a wide opening. The red bird echoes its counterpart at Clear Water Bay.
Hung Hom and a reputation for hands-on skills make this a trade school in student slang.|The professor asked for an elevation of Innovation Tower. My ruler put in for vacation.|White bands shift from floor to floor around a leaning glass wall. Walk to both ends to compare the outlines.
Students play on a sound-alike for “sharp minds.” Here they've turned it into a society.|How many holes in the Central Building? Sharp question. Can I borrow a ruler?|Breaks in the horizontal bands create deep grooves and hollows like a weathered Taihu stone.
A digital duck given to graduates lent the campus its nickname.|Halfway through the group photo I noticed the duck had put on its gown before I did.|The façade folds like a paper lantern. Follow the diagonal ridges to see the glass change direction.
First-years compared life in the residential colleges to magic school. The name adds a touch of Yungu.|One lap of the Academic Ring later, I'm still taking Intro to Finding My Way.|A ring of walkways opens onto the plaza. Raise the camera to see the low rotunda inside the ring.
The joke pairs the Wujiaochang neighborhood with a decidedly practical secretarial program.|Today's reporting assignment is to verify whether there's an assignment due tomorrow.|A bridge links the twin towers. Look for the sphere at the center and the broad, low podium.
An online nickname shortens the much grander “Shapocun School for Skilled Trades.”|A senior put the morning tai chi group at Xingqing Park on the list of students graduating late.|Long dark windows sit between blocks of pale stone. Follow the low brick wall to the gallery entrance.
Students shortened “Zuojialong Vocational School” to Zuo Tech. Zuo also means “left.”|I said I go to Zuo Tech. My friend asked if I just keep turning left from the subway.|A deep overhang extends over two sections of different heights. Pale vertical fins shade the glass.
Give the local name Majiagou a saint's title and you have the neighborhood's favorite school nickname.|My gloves froze into one mitten outside. Five minutes indoors and I had two again.|Rows of tall windows frame the central tower. A wide porch and a small rooftop pavilion underline the symmetry.
The Xueyuan Road address and a love of aviation inspired this nickname.|The paper plane landed on time. I'm still stuck in traffic on Xueyuan Road.|Huge arched windows are set into pale stone. Their dark frames fan out above broad steps.
Say the school's initials fast and they sound like “watermelon.” That makes the students melon seeds.|Melon Seeds, assemble! Let's see whose paper plane goes farthest over the water.|Each floor slab ends a little earlier than the one below it. From the water the library looks like a wedge.
Students at Liangxiang came up with their own initials for the school. LIT, of course.|At sunset my roommate points to the lights of Liangxiang. “Now that's LIT.”|A regular grid of glass panels shows through the lobby. Slender columns line both sides under the eaves.
The nickname inspired this fictional campus, where the computer lab and homework take center stage.|I submitted nine final versions. Yinhe would like to know which one to run.|Pale stone walls taper upward. Red stars fill the gap between the broad gateway and a flat golden canopy.
A farming nickname grew out of the school's specialty. Students are just as eager to discuss lunch.|My roommate studies automatic irrigation. I'm working on automatic meal card top-ups.|A circular flower bed sits in front of a regular red brick façade. Walk around it between two rows of trees.
The nickname is a pun on the school's generous giveaways. Even the dining hall got a batch of colorful potatoes.|Other schools show off their research with slides. We line up for bowls.|Vertical lines run all the way up the central tower. The wings step down on both sides.
Nanqi is the neighborhood. In the local dialect the school's initials can also sound like “baggy pants.”|The gift shop only had one size of baggy pants left. Turns out it was a key ring.|Narrow windows form vertical bands on the red-brown library tower. Look for pale geometric details at the top.
Take the street number and add a forest of shade trees. Even orientation coverage has used this nickname.|Three forests into my bike ride and the map still says I'm on campus.|The arena roof forms a continuous curve. Raise the camera to see two rows of raised skylights.
With so many campuses the running joke is that the whole city of Changchun sits inside the school.|My friend said he was nearly on campus. I forgot to ask which one.|Six huge red columns carry the beam. The deep green roof and pale wings frame the entrance.
`)
sites.forEach((site,i)=>fields([site.lore,site.quip,details[i]],stories[i]))
// Answers are written correct-first. Unshuffle the source choices for the
// dictionary only. The actual quiz and saved answer indices stay untouched.
const lessons=rows(`
School of Architecture|Architecture|How Arches Carry Loads|What kind of stress does the masonry arch at the Second Gate mainly rely on under a vertical load?|Compression|Tension|Torsion|The arch carries the load to its supports through compression.
School of Light Industry|Light Industry Technology|Cardboard Structures|Which property does the wavy core of a light cardboard box for the archway improve most?|Bending stiffness|Transparency|Electrical conductivity|The fluted core holds the faces apart, making the same amount of material harder to bend.
School of Civil Engineering|Civil Engineering|Expansion Joints|Why leave an expansion joint between the walkway and the library?|To allow thermal movement|To add dead weight|To cancel gravity|Materials expand and contract as temperatures change. The joint leaves room for that movement.
School of Chemical Engineering|Chemical Engineering|Heat Transfer|You pour hot tea into a vacuum flask by the pavilion. What does the vacuum mainly reduce?|Gas conduction and convection|All thermal radiation|Evaporation of the tea|A vacuum contains very little gas to carry heat by conduction or convection.
Faculty of Education|Education|Formative Assessment|Which activity helps a teacher at Jingshi Hall adjust a lesson in real time?|An anonymous poll with feedback|End-of-term rankings only|A survey at graduation only|Formative assessment gives feedback while learning is still in progress.
School of Architecture|Architectural Conservation|Historic Façades|What should come first when restoring the Main Building's clock tower?|Survey and document it|Replace every old brick|Invent new decorations|A record of the original condition helps keep changes small and gives you a basis for comparison.
School of Economics|Economics|Opportunity Cost|A lecture at Mingde Hall means missing a work shift. What determines the opportunity cost?|The best alternative you give up|Last year's tuition|The sum of every option|Opportunity cost is the value of the best option you pass up.
School of Computing|Computer Science|Data Structures|Zhijiang Clock Tower takes bookings in order of arrival. Which structure fits?|Queue|Stack|Unordered set|A queue is first in, first out.
School of Information Science|Automation|Feedback Control|What does Hanqing Auditorium need to adjust its AC to the actual room temperature?|Temperature sensor feedback|A calendar alone|A fixed power setting|A feedback controller compares the measured temperature with the target.
School of Mathematics|Mathematics|Rotational Symmetry|Model Boya Pagoda as a regular octagon. What is its smallest positive angle of rotational symmetry?|45°|30°|90°|Divide 360° by 8 to get 45°.
School of Chemistry|Chemistry|Chemical Change|Which change on the lawn outside the main hall is chemical?|A rusty iron railing|Dew forming|Ice melting|Rusting creates a new substance.
School of Literature|Chinese Language & Literature|Classical Poetry|“The pond at the Pavilion of Harmony is like a mirror.” Which figure of speech is at work?|Simile|Rhetorical question|Parallelism|The mirror comparison highlights the still water and its reflection.
School of the Environment|Environmental Science|Stormwater|What do permeable pavers near the Lake Pavilion do?|Increase infiltration|Block all groundwater|Speed up runoff|Permeable paving lets some rain soak into the ground where it falls.
Faculty of Education|Education|Inquiry Learning|Which task suits an inquiry lesson at the Liwa Riverside Book Café?|Ask questions and gather evidence|Copy the conclusion|Memorize book titles|Inquiry learning encourages students to ask questions and test ideas.
School of Marine Science|Marine Science|Ocean Physics|Head to the shore from Jiannan Auditorium. Which bodies cause most of the tides?|The Moon and Sun|Mars and Jupiter|Polaris|The Moon is relatively close to Earth, so its tidal effect is especially strong.
School of Surveying & Mapping|Surveying Engineering|Campus Maps|On a 1:1,000 map of Cherry Hill, how far is 2 cm on the ground?|20 m|2 m|200 m|Each centimeter on the map represents ten meters on the ground.
School of Civil Engineering|Civil Engineering|Timber Joints|Which joint fits a projecting piece into a matching recess in Yuelu Academy's timber frame?|Mortise and tenon|Weld|Rivet|The tenon projects into a matching hole called the mortise.
School of Astronomy|Astronomy|The Northern Sky|From North Hall, which direction does Polaris roughly mark?|Due north|Due east|Due south|Polaris lies very close to the north celestial pole.
School of Architecture|Architecture|Composition|What layout do the central portico and dome of Sipailou Auditorium emphasize?|Axial symmetry|Random scatter|A continuous spiral|The portico and dome share a central axis.
School of Electronics|Electronic Science & Technology|Basic Circuits|A desk lamp in Qingshuihe Library has constant resistance. Halve the voltage. What happens to the current?|It halves|It doubles|It stays the same|With constant resistance, Ohm's law makes current proportional to voltage.
School of Ecology|Ecology|Seasonal Changes|How would you compare when the ginkgos at Huize Hall turn yellow?|Check the same trees regularly|Take one photo|Change cities each time|Checking the same sample at regular intervals makes changes easier to compare.
School of History|History|Primary Sources|Which source gives direct evidence of the original façade at Hongjialou?|A photo taken at completion|A modern game scene|A fictional campus tale|An original photograph can show architectural details as they were at the time.
School of Textiles|Textile Science|Woven Fabrics|Which two sets of yarn cross in a woven souvenir scarf from Tiancizhuang Clock Tower?|Warp and weft|Loops and stitch length|Cotton and cottonseed|A woven fabric interlaces warp and weft yarns.
School of Ethnology|Ethnology|Field Notes|Before recording an oral history interview at the Grand Auditorium, what should you do?|Explain the purpose and ask permission|Publish the raw audio|Fill in the answers yourself|Fieldwork starts with respect for the participant's wishes.
School of Data Science|Data Science|Clock Tower Footfall|Five one-minute counts at Spiral Spud Plaza are 8, 9, 10, 11 and 62. What's the median?|10|20|62|The middle value is 10. Making the largest count even bigger wouldn’t move the middle.
School of Management|Business Administration|Balancing the Books|A Swasey Hall fundraiser sells 20 items for ¥10 each. Each costs ¥6. With no other expenses, what's left?|¥80|¥120|¥200|Each item brings in ¥4 after costs. That's ¥80 in total.
School of Civil Engineering|Civil Engineering|Sunshades|What can the vertical fins at Huxi Library help reduce?|Direct low-angle sunlight|Gravity|Changes in air pressure|Properly angled vertical fins can block sunlight coming from the side.
School of Marine Science|Marine Science|Salinity|At the Yushan Fisheries Hall exhibit, what usually lowers surface salinity in an estuary?|More freshwater runoff|Faster evaporation|No freshwater supply|Fresh water from rivers dilutes seawater in the estuary.
School of Dentistry|Dentistry|Tooth Anatomy|The exhibit by Huaxi Clock Tower asks what incisors mainly do.|Cut food|Grind food|Detect sounds|Their thin edges are well suited to cutting.
School of Mechanics|Engineering Mechanics|Torque|Where does the same perpendicular push produce the most torque on the Lingxi Library door?|Farthest from the hinge|At the hinge|In the middle|Torque equals force times the perpendicular lever arm.
School of Grassland Science|Grassland Science|Quadrats|Plants cover 7 m² of a 10 m² sample plot by Kunlun Hall. What's the percentage cover?|70%|30%|17%|Divide the area covered by plants by the total plot area.
School of Naval Architecture|Naval Architecture & Marine Engineering|Buoyancy|A model ship at the Old Library floats at rest. How does buoyancy compare with its weight?|They're equal|Buoyancy is greater|Weight is greater|The net vertical force on a floating object at rest is zero.
Department of Mathematics|Mathematics|Counting Arrangements|Two students choose different seats from three empty ones at Yidan Library. How many arrangements are possible?|6|3|9|The first student has three choices. The second has two left.
School of Physical Science|Physical Science|Optical Materials|What lets you see the inside of the library through the glass?|Visible light transmission|Total absorption|Total reflection|Transparent materials let some visible light pass through.
School of Engineering|Computer Science|Sampling|Record the sundial's shadow once a minute for an hour. Count the start and exclude the endpoint. How many samples?|60 samples|61 samples|59 samples|There are 60 one-minute sampling points when you include only the starting endpoint.
School of Systems|Smart Transportation|Bus Scheduling|A shuttle leaves Red Bird Plaza every ten minutes. Starting now and excluding the endpoint, how many leave in an hour?|6 departures|5 departures|10 departures|Sixty minutes divided by ten gives six departures.
School of Design|Design|Accessible Signs|How can an Innovation Tower map help people who have trouble telling colors apart?|Combine color, text and shapes|Use only red and green|Remove all signs|Several kinds of cues make a sign easier to read.
School of Architecture|Architecture|Solid and Void|What do the openings cut into the Central Building represent in its composition?|Negative space|Load-bearing walls|Foundations|The spaces enclosed by or cut out of a structure can help define its shape.
School of Engineering|Built Environment|Daylight|What should you record first when studying daylight in a faceted glass building?|Window orientation and shade|Seat colors|Classroom numbers|The sun's angle and nearby obstructions directly affect the light entering a room.
School of Engineering|Energy Science|Energy Use|Lights along the Academic Ring draw 2 kW for three hours. How much energy do they use?|6 kWh|5 kWh|1.5 kWh|Energy equals power multiplied by running time.
School of Journalism|Journalism|Fact-Checking|How should you check an unconfirmed tip for a story about Guanghua Towers?|Check independent sources|Count reposts|Quote an anonymous screenshot|Cross-checking with independent sources reduces the risk of relying on a single mistaken report.
School of Energy & Power|Energy & Power Engineering|Energy Conversion|What does the generator at the Westward Migration Museum convert mechanical energy into?|Electrical energy|Chemical energy|Nuclear energy|A generator converts energy through electromagnetic induction.
School of Metallurgy|Metallurgical Engineering|Identifying Materials|Which two metals make up most of the brass in the Xiaoxiang display case?|Copper and zinc|Copper and tin|Iron and aluminum|Brass is an alloy made mainly of copper and zinc.
School of Astronautics|Space Engineering|Satellite Orbits|Looking up from the main hall, what provides most of the centripetal force on an orbiting satellite?|Earth's gravity|Air resistance|Moonlight|Earth's gravity keeps curving the satellite's path.
School of Transportation|Transportation|Trip Planning|The museum is 900 m from the stop. How long does it take at 75 m per minute?|12 min|9 min|15 min|Divide distance by speed to get travel time.
School of Aeronautics|Aerospace Engineering|Fluid Mechanics|How is a model glider's lift directed relative to the incoming airflow by the Floating Library?|Perpendicular|Parallel|Always horizontal|Lift is the component of aerodynamic force perpendicular to the relative airflow.
School of Optoelectronics|Optical Engineering|Lenses|What kind of lens is in a typical magnifying glass at Liangxiang Library?|Convex lens|Concave lens|Flat glass|Inside a convex lens's focal length, an object forms an upright, enlarged virtual image.
School of Computing|Computer Science|Parallel Computing|Four processors split 40 photos for a history exhibit equally. How many does each handle?|10 photos|4 photos|16 photos|Divide the work into four equal batches of ten.
School of Engineering|Agricultural Engineering|Irrigation|A flower bed by the main hall gets five liters a minute. How much does it need in eight minutes?|40 L|13 L|3 L|Multiply flow rate by time to get total volume.
School of Agriculture|Agronomy|Field Records|A test plot by Block 3 is 20 m long and 10 m wide. What's its area?|200 m²|60 m²|30 m²|A rectangle's area is its length times its width.
School of Physics|Physics|Waves and Sound|What happens to sound waves to produce an echo by the Library Tower?|Reflection|Complete absorption|Light emission|Sound waves bounce off the walls and reach your ears again.
School of Optoelectronics|Optoelectronic Information|The Spectrum|A prism splits white light from the arena skylight into colors. What's this called?|Dispersion|Magnetization|Condensation|Glass has a different refractive index for each wavelength.
School of Earth Sciences|Geology|Rock Types|What type of rock is the granite on display at Geology Palace?|Igneous|Sedimentary|Metamorphic|Granite is an intrusive rock formed when magma cools underground.
`)
academics.forEach(({faculty,major,title,q,choices,at,why},i)=>{
 const answers=choices.slice()
 const [right]=answers.splice(at,1)
 fields([faculty,major,title,q,right,...answers,why],lessons[i])
 choices.forEach((option,j)=>{
   const letter=String.fromCharCode(65+j)
   if(option==='栈'){
     put(letter+'　'+option,letter+'  Stack')
     put(letter+' '+option,letter+'  Stack')
   }
 })
})
// Errands keep the solution order used by each individual mini-game. The
// original ordering matters for the sorting, matching and multiple-pick games.
const errands=rows(`
Three Arches for the Bike Shed|The cycling club wants a Second Gate for the bike shed. All I've got is a silhouette. Can you line up the three arches?|Triple Arch Bean Buns|Three-Arch Bike Bell|Three rings and the dorm manager finally figured out who turned the bike shed into a campus gate.|Build from left to right. The tallest arch goes in the middle.|Low left arch|Tall center arch|Low right arch
Mail Wushan Home|A friend wants me to mail them the archway. Let's make a cardboard one that won't get crushed. It could hold pastries too.|Wushan BBQ Pork Puffs|Cardboard Archway|They ate the pastries first and kept the archway as a pen holder.|Choose two materials that will protect a paper archway in the mail.|Corrugated board|Crumpled packing paper|Solid stone slab|A bowl of water
Lunch for the Crew|Cherry Blossom Walk is closed. We're building a footbridge by the dining hall. First we need to know how many people will cross.|Bridge Pork Chop Noodles|Mini Expansion Bridge|We left an expansion joint in the deck. Now even the lunch line can bend around the corner.|Six can cross at once. There are 42 in line for noodles. Set the number of groups.|7|groups
The Qilitai Thermos|Balitai called us a trade school again. Let's reply with hot tea and a temperature log.|Crabapple Pastry|Thermos Sleeve|They wrote back to say the tea was still hot. Could we fix their water cooler too?|Flip the cards and match the tea readings from each spot.|Pavilion|Cup rim|Cup base
Just One More Minute|It's teaching practice at Jingshi Hall. The teacher wants just one more minute. Can you ring the bell on cue?|Bell Wontons|Right-on-Time Bell|Perfect timing. Even the student teachers in the back woke up.|Ring when the pointer crosses the gold zone. Two hits and class is over.|Ring
The Missing U|Everyone calls it Con U. The club says a U vanished from the sign. Let's check the old photos first.|Pok Fu Lam Pineapple Bun|Brass Letter Mold|The old photos show the V was always there. Guess what went missing was our attention to detail.|Pick two reliable sources for the original inscription.|Dated photo|Original elevation|Roommate's dream|Anonymous ghost story
Sailing Spoon Pond|They call Spoon Pond the Century Sea. The club wants a paper boat race, and we need to set the entry fee.|Spoon Pond Sweet & Sour Pork|Paper Boat Ticket|We've got enough left for a prize spoon. Luckily we don't have to rent the boats.|Boats cost ¥8 and prizes ¥7. Five people split the total evenly. How much each?|3|yuan
Who's Buying Tonight?|I posted “BG” on the forum and everyone asked for a background image. Get the dinner list straight. Somebody's treating us.|Zhijiang Fish & Pickle Noodles|BG Meal Ticket|Queue's empty and I'm holding the bill. You can post about the next meetup.|Serve the sign-up queue in order, earliest first.|Xiao Qi 17:40|A Chi 17:42|Xiao Shi 17:48|Class Rep 17:50
The Eight O'Clock Alarm|My alarm for Hanqing Auditorium has gone off ten times and won't stop. Can you add a feedback loop?|South Lake Egg Crepe|Alarm Dial|I've factored in my roommate's morning mood. Tomorrow it goes on vibrate.|Complete the alarm loop. Start by sensing sleepiness.|Read status|Check for sleep|Sound alarm|Check again
Lost by the Pagoda|Our orientation map is backwards. The first-years are back at the tower for the third time. Help me turn the octagonal icon full circle.|Pagoda Lotus Root Fritters|Octagonal Compass|We've got our bearings now. That line by the lake is for photos.|Each turn is 45 degrees. How many times must you turn the icon to get back to the start?|8|times
Candy for the Arts Crowd|Qilitai sent hot tea addressed to “Some Liberal Arts College.” The chemistry club wants to send two kinds of candy back.|Balitai Malt Candy|Color-Changing Wrapper|One piece dissolved in tea and another turned into caramel. The neighbors said our reply smelled delicious.|Pick the two sugar samples that underwent a chemical change.|Caramelized|Charred black|Ground to powder|Dissolved in warm water
Last Bus from Night School|Reading night at the Pavilion of Harmony is over. Everyone's still looking for a bus in the hills. Put the announcements in order.|Ma Liu Shui Fish Ball Noodles|Night Reader's Bus Pass|Even the poetry club president made it aboard in dorm slippers.|Arrange the four notices in chronological order.|20:10 Pack up|20:15 Meet up|20:22 Reach stop|20:30 Depart
Duck Relay|Two ducks are racing by the Lake Pavilion again. The environment club wants them on water watch. Mark the video for us.|Pavilion Combo Rice|Duck Track Water Gauge|The ducks crossed the finish line on camera. By the time we walked around the bank they were asleep.|Wait for a ripple to enter the frame. Capture two crossings.|Snap ripple
A Lesson on the Liwa|The visiting Hongmei student teachers have an open lesson by the river. Turn the birds' daily routine into a field exercise.|Liwa Scallion Noodles|Riverside Class Pass|The birds stayed for the whole lecture. Still waiting for their homework.|Pick two things you can put on an observation sheet.|Arrival time|Number of birds present|What the birds dream of|Best bird at math
The Shrimp Tide Clock|The seaside club is hosting a show at Jiannan Auditorium. Their giveaway is a mechanical shrimp. Help sync its claws.|Baicheng Satay Shrimp Noodles|Tidal Shrimp Clip|Both claws closed together. Just right for holding a poster.|Close the claws when the tide pointer crosses the line. Get two hits.|Close claws
Blossom Season Detour|There are more people asking for directions than going to class. The Old Library needs a map people can actually read.|Cherry Hill Hot Dry Noodles|Cherry Hill Detour Map|First question after I posted it, “Where's that flowering tree at the edge of the map?”|One square represents 25 m. How many squares for a 200 m detour?|8|squares
A New Sign for the Park|Visitors keep asking for the park office. Make a wooden sign for the academy without nails. Take the quiz before hanging it up.|Academy Sugar Rice Cakes|Mortise & Tenon Sign|The sign said “Academy ahead.” Now the tourists want to know about electives.|Flip the wooden pieces to match three pairs of joints by shape.|Dovetail|Cross joint|Straight tenon
Fishing for the Moon|The Gulou astronomy group wants to send a night sky photo to Jiuxiang River. Don't mistake the reflection for a second moon.|Starlight Osmanthus Cake|Stargazing Negative|Got the star trails! The curve in the bottom right is my flashlight wandering through the shot.|Expose the film when the lens is centered. Get two shots.|Expose
A Four-Pawed Client|An urgent design brief just came in from Jiulong Lake Wildlife Park. The Sipailou cats need a napping pavilion.|Sipailou Duck Blood Vermicelli|Paw Print Stamp|The client skipped the signature and approved the plans by lying on them.|Choose two features that keep the rain out and let the sunshine in.|Overhanging eaves|Sun-facing opening|Sealed on all sides|Exposed paper roof
Lights in the Park|The Qingshuihe photo group is waiting for the lights. Ginkgo leaves have hidden the numbers. Can you reconnect the lamps?|Ginkgo Pumpkin Cake|Ginkgo Night-Light|The sharpest shot they got was me showing up late with a tripod.|Match the endpoints with the same lamp ID.|Lamp A|Lamp B|Lamp C
All 95 Steps|From the bottom of the Donglu steps to Huize Hall, can we make enough ginkgo bookmarks for the whole group?|Donglu Rose Pastry|95 Steps Bookmark|Those bookmarks are in our field journals. Nobody mistook the steps for our sample count this time.|Record a reading every five steps over 95 stairs. Skip the start. How many times do you record?|19|times
Dating a Punchbag|The Hongjialou gallery got a parcel labeled “Punchbag.” Inside were some old photos. Help put them in order.|Honglou Savory Crepe|Honglou Film Negative|Once the exhibit opened, the sports club asked for its punchbag back.|Make a timeline with the oldest photo first.|Faded print, 1926|Dated on back, 1958|Color print, 1987|Digital photo, 2005
Weave a Clock Tower|We're putting Tiancizhuang Clock Tower on a scarf. Su Daqiang's loom needs the warp and weft colors sorted first.|Clock Tower Suzhou Noodles|Woven Watch Strap|The workshop knitted a tiny scarf for the tower. It fits the model perfectly.|Flip the spools to find three matching color pairs.|Crimson yarn|Lake blue yarn|Golden yarn
Stories from the Lunch Counter|Everyone raves about the food. I want to record an oral history of the dining hall. Show the cook how the interview will work.|Weigongcun Beef Noodles|Dining Hall Fieldbook|The cook spent ten minutes explaining how to knead dough. Editing it made me hungry three times.|Put the interview steps in a respectful order.|Explain purpose|Ask permission|Start recording|Ask for review
What's On at the Spud Tower?|Club sign-ups have spread all the way to the clock tower. Someone slipped a duplicate ticket onto the check-in sheet. Find it.|Longgang Spiral Fries|14-Tier Spud Pass|The schedule's sorted. Our next event is called “How to Say No to the Next Event.”|Find two tickets with the same booth and number.|Photo 014 · A|Photo 014 · B|Photo 041 · A|Debate 014 · B
Twin Ducks, North and South|Two ducks arrived at the Swasey Hall fundraiser demanding dim sum. Can you check the books for their combo meal?|Twin Duck Combo Rice|Cantonese Duck Pin|The ducks split the proceeds. One paid for dim sum and the other packed up the leftovers.|The meal brought in ¥48 and cost ¥30. Two ducks split the surplus equally. How much each?|9|yuan
The Goose Crossing|The Huxi geese have claimed the path to the library. Log two crossings without disturbing them.|Huxi Spicy Noodles|Goose Foot Pass|Readers know to give way to the geese. We're still waiting for the geese to return the favor.|Wait until the path clears. Log a crossing when the pointer reaches gold.|Log crossing
Six Missing Drops|Two water radicals are missing from the Yushan sign. The fisheries hall is turning into a sheep farm. Turn “every sheep” back into “ocean.”|Yushan Mackerel Dumplings|Six Drops Magnet|All six drops are back. The sheep says it was only sitting in on class.|Build the two characters for ocean from left to right. Add three drops before “every,” then three before “sheep.”|First three drops|Every|Next three drops|Sheep
Moziqiao Molars|The tooth model by Huaxi Clock Tower fell apart. Our neighborhood's name means “millstone,” but teeth do more than grind.|Huaxi Clock Tower Wontons|Molar Model|Model's back together. Guess which came up first, the teeth or the wontons?|Match the tooth models by name.|Incisor|Canine|Molar
Moving Day Mechanics|The Lingshui Creek movers have a bookshelf to shift at Lingxi Library. A senior says to balance the book carts first.|Lingshui Chicken Salad|Book Cart Charm|Most useful mechanics lesson today? Pushing a cart beats carrying books.|Split 36 books evenly among four carts. How many per cart?|9|books
Reverse Camel Parking|My souvenir camel license needs a road test stamp. The Xiaguanying driving school says a campus run can stand in for a long trek. Deal?|Xiaguanying Beef Noodles|Camel License|Passed! That license only covers paper camels. Please don't ride a real one to class.|Park the paper camel in the gold spot twice.|Park camel
Adrift in the Minhang Wilds|A senior at Xuhui wants to send Minhang a paper boat. Two seams are leaking. Pick some supplies.|Dockside Pan-Fried Buns|Slipper Gate Ferry Ticket|It floats! Alumni sketched the old wilderness onto the sail.|Choose a light hull and something to seal its edges.|Thin cardboard|Waterproof tape|Solid dumbbell|Wire mesh
The Last Row at Lychee Grove|Only the back row is open at Yidan Library. How do we count seating plans without putting anyone in the same seat?|Lychee Grove Ice Jelly|Lychee Seat Tag|Great seating plan. All three of us still wanted the seat by the outlet.|Three students take three different seats. How many seating plans are possible?|6|ways
Setup Complete at Last|Line one of the first-year guide threw an error. Recover the terminal steps before tonight's optical materials demo.|Zhangjiang Coder Fried Rice|Setup Complete Sticker|My computer finally recognized me. It calls me Unnamed User.|Put your first lab session in order.|Start computer|Open editor|Enter print statement|Run and check output
Sun-Dried Stress|Someone by the Clear Water Bay sundial said UST means Stress and Tension. Schedule a few breaks for my sea-view study session.|Clear Water Bay Butter Bun|Red Bird Break Pass|The bird's shadow just moved one notch. Today's break made it onto the timetable.|Study for 25 minutes and rest for five. How many minutes of rest in three rounds?|15|minutes
An Orientation Kit on the Move|My admissions kit builds a tiny Red Bird Plaza. Put it together and ask the School of Systems to schedule its shuttle.|Nansha Red Bird Rice Ball|Red Bird Paper Model|The only difference between the model and the real thing is that the model shuttle always runs on time.|Assemble the plaza from the bottom up.|Lay out base|Add steps|Insert support|Attach Red Bird
A Ruler on Leave|The rulers at Hung Hom Tech are on vacation. Design signs for Innovation Tower so newcomers can find the School of Design.|Red Brick French Toast|Curved Ruler|Now I can start at either end of the building and still know which bend to take.|Color alone won't do. Choose two cues to go with red and green.|Bold arrows|Clear floor numbers|More red paint|Paler green
A Sharp Question|Does cutting all those holes in the Central Building save half the model material? First find three pairs of openings.|Dushu Lake Crab Roe Noodles|Taihu Stone Bookend|You even modeled the holes. Our architecture tutor says empty spaces need careful drawing too.|Match the openings by shape.|Long window|Rounded opening|Square opening
A Little Light for Nottingduck|Our graduation photo turned Nottingduck into a silhouette. Try again by the energy center with a little more light.|Lantern Pumpkin Soup|Graduation Duck Pin|The duck looks better than any of us. It's the class chat icon now.|Take two well-exposed photos when the brightness is in the gold zone.|Add light
Magic School's Power Bill|Welcome dinner lights go all the way around the Academic Ring. The spell that switches them on is a little math.|Yungu Star Ring Cookies|College Light Sign|The lights came on. The real magic is that we stayed under budget.|Eight sets of lights use two energy squares each. How many squares do we need?|16|squares
Which Final Draft?|Three final drafts turned up just before the Guanghua Towers newsroom deadline. Help me find two solid sources.|Wujiaochang Scallion Pancake|Final Draft Stamp|The announcement's out. Someone just asked which day the teacher meant by “tomorrow.”|Verify the deadline using two primary sources.|Instructor's signed notice|Original course post|Cropped chat screenshot|Roommate's sleep talk
Tai Chi Super Seniors|Someone put the park's morning tai chi regulars on the alumni list. Let's show them a generator powered by their routine.|Xingqing Chili Oil Noodles|Tai Chi Dynamo|The group said we could count the watts later. Just make sure we come back tomorrow.|Follow the disc's rhythm. Tap Push Hands twice in the steady zone.|Push hands
Zuo Doesn't Mean Turn Left|Someone read Zuo Tech as “turn left” and circled the library three times. Help me recover the metallurgy exhibit cards.|Zuojialong Rice Noodles|Brass Direction Sign|We put the full name on the sign. The morning runners said they quite liked the extra laps.|Match the display labels by material.|Brass|Aluminum sheet|Steel strip
Stars over St. Majiagou|The astronomy club needs two star trails for an ice sculpture. Keep your gloves on. The lens isn't a hand warmer.|Majiagou Red Sausage Rice|Crystal Star Trail|The stars passed in two seconds. We spent all evening reviewing the footage by the radiator.|Log two passes as the bright dot crosses the viewing window.|Track star
Paper Planes on Time|The plane's landed and the pilot's still stuck on Xueyuan Road. Schedule the museum's paper plane day.|Xueyuan Road Cloud Buns|Paper Plane Boarding Pass|Everything ran on time except getting a plane down from a tree.|Put the ground announcements in time order.|07:42 Fold wings|07:48 Taxi test|07:55 Board|08:00 Take off
Melon Seed Test Flight|The Melon Seeds are racing paper planes by the Floating Library. Our logo's ready. Pick two parts that qualify us for entry.|Melon Seed Cold Noodles|Melon Seed Wing|The winner folded the plane before eating watermelon. Keeps the paper dry.|Parts must be light and balanced on both sides. Choose two.|Matching paper wings|Thin paper tail|Iron block on one side|Full water bottle
Get LIT|The Liangxiang crew wants to project LIT onto the reading corner wall. Put the three light boxes back in place.|Liangxiang Chestnut Cake|LIT Lens|As soon as the letters lit up, someone asked if we could switch to night mode.|Spell the three-letter nickname for Liangxiang Institute of Technology.|L|I|T
Yinhe Cleans Up|Four classmates sent twelve final drafts. Ask the lab assistant to split the archiving among four teams.|Yinhe Star Fried Rice|Archive Floppy Disk|Only one final draft left. Don't ask why the filename ends in a two.|Twelve files, four groups. How many files each?|3|files
The Farm Meal Card|The farming club's lunch coupons came out as livestock feed tickets. Sort out what goes in the field and what goes in the bowl. Try the new dish too.|Haidian Corn & Rib Rice|Wheat Ear Meal Card|The sprinklers are on time and so is my lunch. We're both growing nicely.|Match each crop's test plot to its menu card.|Corn|Wheat|Pumpkin
The Great Potato Giveaway|The School of Agriculture has another free tasting. Sort the colored potatoes by harvest date. Color alone won't help.|Beef & Rainbow Potatoes|Potato Ticket Stub|The results are plain to see. All three trays are empty.|Arrange the trays by harvest date, earliest first.|Sep 3 · Purple|Sep 8 · Yellow|Sep 21 · Red
The Nanqi Echo|The Baggy Pants Tech key rings sold out. Let's give the last one a hidden sound. Record an echo at the tower.|Nanqi Potstickers|Baggy Pants Key Ring|Shout “Vacation!” and the echo replies faster than a teacher ever would. It's ready for your ringtone.|Record twice when the echo peak enters the gold zone.|Record
A Spectrum in the Woods|Leaves are covering every sign to the arena in Forest 1037. Pick up two things on the way for a spectrum demo.|Forest Pork Stir-Fry|Leaf Spectrum Card|All seven colors! The map finally admits we've reached the arena.|The optics club wants to split white light into colors. Bring the two essentials.|White lamp|Prism|Opaque metal box|Blank notebook
A City Inside Campus|They say the whole city of Changchun is on campus. Geology Palace got rocks from three campuses, and the labels are all mixed up.|Geology Palace Crispy Pork|Folding Changchun Ticket|Six campuses made a loop on the minimap. I almost stamped the entire city.|Pair up the three sets of rock labels before you go.|Granite|Limestone|Basalt
`)
sites.forEach(({errand:e},i)=>fields([e.title,e.brief,e.dish,e.reward,e.end,e.clue,...e.items],errands[i]))
// Passport entries include the visual references shown after collecting a stamp.
const passport=rows(`
Shuimu South Gate|The robotics club is recruiting under the three arches at Wudaokou. Who's handing out flyers?|A freshly soldered robot|The club president, still in bed|Three days of soldering and the robot can finally hand out flyers at the South Gate fair. That's what we call putting a Wudaokou degree to work.|The three white arches of the Second Gate|Stone pillars at Wushan Archway|Cherry Blossom Walk|Crabapple season
The Last Bell|You hear the classroom bell. What's your first move?|Pack up and grab a lunch seat|Wait for the teacher's “one last thing”|The teacher asked for one more minute. The clock tower ticked off three. The front row warmed up their meal cards just by holding them.|The wooden clapper emblem and brass lecture bell|The Main Building's red brick clock tower|Spoon Pond and campus paintings|The teaching tradition of Qiushi Lecture Hall|Ho Shai Lai Teaching Hall and its door signs
Tower, Lake and What?|In the pun “one tower, one lake, one tu,” what does tu stand for?|Campus map|Library|Boya Pagoda, Weiming Lake and the library. Put their Chinese initials together and it sounds like “a total mess.” That describes my sense of direction perfectly.|Boya Pagoda, Weiming Lake and the library|Lotuses on Horseshoe Lake|The Pavilion of Harmony and its reflection|Water features and the Lake Pavilion|The Liwa riverbank|Lotus Lake and Tan Kah Kee-style roofs
Cherry Hill Academy|What's the quickest way to an 8 a.m. class on Cherry Hill?|Leave early and dodge the photo line|Pole-vault with a selfie stick|A first-year asked how long Cherry Blossom Walk was. “Three minutes in winter,” said a senior. “One whole class in spring.”|Cherry Hill, blossoms and historic dorms|The entrance to Yuelu Academy|North Hall and its vines at Gulou|The dome of Sipailou Auditorium
Ginkgo Dorm|Your roommate says there's a ginkgo bookmark on the bed. What is it probably?|A fallen leaf tucked into a textbook|A library card|Dorm rule one, the last person out turns off the lights. Rule two, wake up anyone who's still asleep.|Ginkgo festival and golden canopies|Ginkgo trees and leaf bookmarks|Hongjialou campus postcards|Red brick windows at Tiancizhuang Clock Tower|Woven patterns at the Museum of Ethnology|Residential colleges and dorm lounges
Twin Duck Meal Ticket|Which mascots in the Twin Ducks dining hall speak the best Cantonese?|Two ducks|The Huxi black swans|One asks, “What tea are you having?” The other says, “Extra rice, please.” Hear that in Cantonese and you know you caught the right shuttle.|The Twin Ducks pun and duck figurines|Huxi's beloved black swans|Yushan Fisheries Hall and marine motifs|Huaxi Clock Tower and the dining hall clock
Kunlun Study|Your group project discussion is getting lively. Where should you take it?|Front row of the quiet zone|Book a discussion room|I booked a silent pod so I wouldn't fall asleep in the library. My roommate says I've given my snoring a private room.|The long reading tables at Lingxi Library|Kunlun Hall on Yuzhong Campus|The Central Court's brick walls and window grilles|Yidan Library and open study areas|Library quiet pods
Red Bird Design Harbor|What else can the original red bird in the plaza do?|Tell time by its shadow|Predict tomorrow's GPA|The sundial said it was early. The enrollment system said the class was full. A friend from Wujiaochang suggested setting the campus network five minutes fast too.|The Red Bird sundial|Red Bird Plaza and its sculpture|Innovation Tower's flowing outline|The Taihu stone openings of the Central Building|Lantern and folding fan forms at the energy center|Yungu Campus and its Academic Ring|Guanghua's twin towers and the Wujiaochang joke
Westbound Station|Why does the station set its alarm ten minutes fast?|To catch the 7:50 express to an 8 a.m. class|To make the train go 10 km farther|First train to the morning lecture, last train to the deadline. Change at the library and keep your homework with you at all times.|Suitcases at the Westward Migration Museum|Railway Park and its locomotive|Ice crystals at the Snow and Ice Festival
Flight Workshop|What does the equipment cabinet labeled “Yinhe” pay tribute to?|A telescope|A supercomputer|My roommate asked Yinhe how much homework was left. Its first suggestion was to remove all nine copies of “final” from the filename.|The Aerospace Museum|Model aircraft in the aviation gallery|Memories of the school in Yan'an|Yinhe supercomputers
Wheatfield Museum Park|Which 8 a.m. commute feels most like biking through a forest?|Forest 1037 Hall|Changchun Loop Hall|The welcome chat said to bring sunscreen. Nobody mentioned learning the trees. Even the cow in the shade is sitting in on class today.|Experimental wheat plots|The agricultural park and insect museum|The Serving Ox sculpture|Forest Hall and tree-lined paths|Mineral specimens at the geology museum
`)
tours.forEach((t,i)=>fields([t.name,t.q,...t.answers,t.story,...t.schools.map(([,detail])=>detail)],passport[i]))
// Letter-spaced 3D inscriptions are painted directly on canvas textures.
Object.assign(campus,{
 '钟 楼  ·  薯 塔':'SPIRAL SPUD TOWER','百万大道   /   钟楼广场':'Million Avenue / Clock Tower Plaza',
 '北 洋 大 学 堂':'PEIYANG COLLEGE','丽 娃 河 畔 书 吧':'LIWA BOOK CAFÉ','惟楚有材':'Talent thrives in Chu',
 '于斯为盛':'Here it flourishes','岳 麓 书 院':'YUELU ACADEMY','会 泽 院':'HUIZE HALL','大 礼 堂':'AUDITORIUM',
 '怀 士 堂':'SWASEY HALL','图 书 馆':'LIBRARY','樱 顶 书 院':'CHERRY HILL','学 术 环    /    THE RING':'THE ACADEMIC RING',
 '光 华 双 塔':'GUANGHUA TOWERS','石 语 中 心':'STONE GALLERY','创 新 工 坊':'INNOVATION LAB',
 '西 迁 站    1956':'WESTBOUND · 1956','农 林 昆 虫 馆':'INSECT MUSEUM','汉 卿 会 堂':'HANQING HALL',
 '合 一 亭':'HARMONY','令 希 图 书 馆':'LINGXI LIBRARY','昆 仑 堂':'KUNLUN HALL','光 华 楼':'GUANGHUA',
 '西 迁 博 物 馆':'WESTWARD MUSEUM','五 道 口':'WUDAOKOU','建 南 大 会 堂':'JIANNAN HALL',
 '水 产 馆':'FISHERIES HALL','良 乡 图 书 馆':'LIANGXIANG LIBRARY','三 号 教 学 楼':'BLOCK 3',
 '　光谷体育馆':'OPTICS VALLEY ARENA','地 质 宫':'GEOLOGY PALACE','主 校 区':'MAIN CAMPUS',
 '半 日 咖 啡    ·    COFFEE':'HALF DAY COFFEE','地球oline超市    ·    MART':'EarthOline MART',
 '钟楼广场':'Clock Tower Plaza','钟楼在校园中轴西端，14 层弧形挑檐向上收拢。登上观景层，沿百万大道望向图书馆和教学区。':'Fourteen curved tiers taper toward the top of the clock tower at the west end of the campus axis. Go up to the lookout for a view along Million Avenue to the library and classrooms.',
 '登塔俯瞰校园':'Look out over campus','参观其他楼层':'Explore other floors','数据科学小课':'Data Science Class'
})
for(let i=1;i<=11;i++)put('集章 '+String(i).padStart(2,'0'),'STAMP '+String(i).padStart(2,'0'))

const core=rows(`
Calculus|What is the derivative of f(x) = x² at x = 3?|3|6|9|Differentiate to get f′(x) = 2x, then substitute 3.
English|Which word means the grounds and buildings of a school?|Campus|Course|College|A campus is a school's grounds and buildings.
Chinese Literature|Which work describes the sunset and a lone duck flying together, the autumn river blending into the sky?|A Record of Yueyang Tower|Ode to Red Cliff|Preface to Tengwang Pavilion|Wang Bo painted this autumn river scene in his Preface to Tengwang Pavilion.
Intro Physics|Ignoring air resistance, what stays constant during free fall near Earth?|Height|Acceleration|Speed|Acceleration due to gravity is nearly constant near Earth's surface.
Programming|How many bits are in a typical byte?|8|16|32|1 byte = 8 bits.
Music Appreciation|How many keys does a standard piano have?|72|80|88|A standard piano has 52 white keys and 36 black keys.
General Elective|Which planet is closest to the Sun?|Mercury|Earth|Venus|Mercury also has the shortest orbit, about 88 Earth days.
`)
courses.forEach(([title,q,choices,,why],i)=>fields([title,q,...choices,why],core[i]))

// Complete phrases are important for the clues. A hint in a matching game
// should never accidentally give away the order in a different puzzle.
Object.assign(campus,{
 '校园委托':'Campus Requests','同学委托':'Student Requests','全部委托':'All Requests','全部校园委托':'All Campus Requests',
 '楼群手记':'Campus Journal','我的纪念品':'My Souvenirs','查看纪念品册':'Souvenir Album','可接':'Available',
 '搜外号、院系、委托或特餐':'Search halls, subjects, requests or specials','搜索委托':'Search requests',
 '已留念':'Collected','已收藏':'Collected','枚纪念品':'souvenirs','接下委托':'Accept Request',
 '去地标现场':'Go to the landmark','前往起跑点':'Go to the start','带我去互动点':'Take me there',
 '只标路线':'Mark route only','课表与邀约':'Schedule & Invites','先进入建筑':'Enter the building first','返回委托':'Back to Request',
 '完成一条校园委托，在这里收下同学送的纪念品。':'Complete a request to collect your first gift from a classmate.',
 '没有匹配项，换个词试试。':'No matches. Try another search.',
 '按 E 处理现场委托':'Press E to help out here','按 E 开始校园跑':'Press E to start the campus run',
 '排出顺序':'Put in Order','抓准时机':'Time It Right','调节刻度':'Set the Dial','挑选两件':'Pick Two','翻牌配对':'Find Pairs',
 '开始排出顺序':'Start Sorting','开始抓准时机':'Start Timing','开始调节刻度':'Set the Dial',
 '开始挑选两件':'Choose Two','开始翻牌配对':'Match Cards','提交读数':'Submit','金色区内按下':'Tap in the gold zone',
 '切换慢速':'Slow Down','恢复常速':'Normal Speed','按顺序依次选择':'Choose in order','选中两项，再确认':'Pick two and confirm',
 '重选':'Reset','确认提交':'Confirm','还有点少，再往上调。':'A little low. Turn it up.',
 '读数偏大，再试一次。':'Too high. Try again.','还差一次':'One more','漂亮，再来一次！':'Nice! One more!',
 '这次没对准，已完成的次数保留。':'Missed it. Your earlier hits still count.','配对成功！':'A match!',
 '记住这两张。点下一张继续。':'Remember those two. Pick another card to keep going.',
 '请把选项补齐。':'Finish choosing first.','再想想委托人要的是什么。':'Think about what your classmate asked for.',
 '顺序还有问题，再试试。':'The order is off. Try again.','已选两项，取消一个就能换。':'Two picked. Deselect one to swap it.',
 '吃完本校特餐':'Finish the local special','在阅览座自习':'Study at a library desk','小睡一小时':'Nap for an hour',
 '换上指定外套':'Put on the requested jacket','完成一圈校园跑':'Run one lap','喝一杯拿铁':'Have a latte',
 '领一瓶柠檬汽水':'Pick up a lemon soda'
})
for(let n=1;n<=4;n++){
 put('还差 '+n+' 项',n+' more to pick')
 put('第 '+n+' 步','Step '+n)
}
const wear=['Campus Blue','Tangerine','Pine Green','Charcoal','Cherry Red','Golden Yellow']
const errandsAt={
 study:'在阅览座自习',nap:'小睡一小时',jog:'完成一圈校园跑',coffee:'喝一杯拿铁',drink:'领一瓶柠檬汽水'
}
function addDialogue(site){
 const {id,errand:e}=site,course=academics[id],door=id===24?'钟楼 · 薯塔':site.name
 const subject=campus[course.title],faculty=campus[course.faculty],special=campus[e.dish]
 const stop=campus[door]
 const activity=e.life==='meal'?'在食堂吃完「'+e.dish+'」':e.life==='wear'?'在衣柜换上「'+jacketNames[id%6]+'」':errandsAt[e.life]
 const meal=e.life==='meal',treat=e.life==='coffee'||e.life==='drink'
 if(meal)put(activity,'Finish the '+special+' in the dining hall')
 if(e.life==='wear')put(activity,'Put on the '+wear[id%6]+' jacket at the wardrobe')
 const goal=campus[activity]
 put('今天窗口供应「'+e.dish+'」。别人记课表，我先记菜单。','Today’s special is '+special+'. Everyone else memorizes the timetable. I start with the menu.')
 put(course.faculty+'在上「'+course.title+'」。带上校园卡，别又拿饭票去签到。','The '+faculty+' is teaching '+subject+'. Bring your student ID. You tried to sign in with a meal ticket last time.')
 put('已经去'+door+'了。去看看「'+e.title+'」还缺什么。',' is already at '+stop+'. See what’s left to do for “'+campus[e.title]+'”')
 put('我收到消息了。'+activity+'，这一步就靠你啦。','I got the message. '+goal+'. I’m counting on you!')
 put('最后一站是'+course.faculty+'，选修课的题跟'+door+'有关。','Last stop, the '+faculty+'. The elective question is about '+stop+'.')
 put('我认得你！拿到「'+e.reward+'」的就是你吧？','I know you! You’re the one who got the '+campus[e.reward]+', right?')
 put('答对「'+course.title+'」选修题','Pass the '+subject+' quiz')
 put('为什么叫「'+site.school+'」？','Why “'+campus[site.school]+'”?')
 put('把你的发现带回'+course.faculty+'。在座位旁按 E，答对「'+course.title+'」就交差了。','Take your findings to the '+faculty+'. Press E by a seat and get the '+subject+' question right to finish.')
 put('辛苦啦！接下来，'+activity+'。'+(meal?'记得端到桌边坐下，光取餐可不算。':treat?'这次我请客。':''),'Thanks! '+goal+' next.'+(meal?' Take the tray to a table and sit down. Picking it up alone won’t count.':treat?' My treat.':''))
}
sites.forEach(addDialogue)

// Only a full selection string is safe to translate globally. Single-character
// puzzle tiles (and counters such as “books”) belong to the field game alone.
const waterTiles=sites[27].errand.items,waterLabels=errands[27].slice(6)
function tileSequence(sequence,left){
 if(sequence.length>1)put(sequence.map(i=>waterTiles[i]).join(' → '),sequence.map(i=>waterLabels[i]).join(' → '))
 for(const next of left)tileSequence([...sequence,next],left.filter(i=>i!==next))
}
tileSequence([],[0,1,2,3])
