const ink=0x213043,red=0xb34a34,copper=0xd59c61,sky=0x438dc1,white=0xfaf6eb,green=0x499267,gold=0xe7b344
const PI=Math.PI
export function exhibit(b,x,z,type,accent,seed){
 b.local(x,.83,z,0,()=>{
   const box=(...a)=>b.box(...a)
   const leg=(start,end,c=ink,r=.024)=>b.rod(start,end,r,r,c)
   const sides=[-1,1]
   box(0,.026,0,1.118,.052,.76,ink)
   if(type==='arch'){
     for(let k=0;k<15;k++){
       const u=(k+.5)*PI/15
       box(.463*Math.cos(u),.269+.466*Math.sin(u),0,.103,.153,.305,k===7?white:red,0,0,u-PI*.5)
     }
     for(const s of sides){
       box(.46*s,.16,0,.17,.236,.31,copper)
       box(.46*s,.269,0,.19,.052,.388,white)
     }
   }else if(type==='plane'){
     const start=[-.493,.483,0],end=[.523,.494,0]
     b.rod(start,end,.081,.034,white)
     box(0,.478,0,.21,.033,1.059,sky)
     box(.387,.489,0,.113,.028,.48,white)
     box(.399,.565,0,.1,.175,.028,red,0,0,-.336)
     leg([0,.062,0],[0,.486,0])
     b.ball(-.425,.508,0,.097,.084,.076,sky)
   }else if(type==='ship'){
     b.ball(0,.18,0,.529,.123,.181,accent)
     box(0,.247,0,.891,.047,.271,white)
     for(let i=0;i<3;i++)box(-.108,.319+.097*i,0,.553-i*.13,.089,.201,i===1?sky:white)
     b.cyl(-.211,.607,0,.052,.065,.169,red,10)
     leg([.14,.195,0],[.14,.789,0],ink,.013)
     box(.206,.721,0,.152,.104,.024,gold)
   }else if(type==='green'){
     for(let i=-1;i<=1;i++){
       b.cyl(i*.344,.183,0,.143,.094,.235,red)
       b.cyl(i*.344,.297,0,.13,.132,.024,0x6d4736)
       for(let j=-1;j<=1;j++)b.blob(i*.344+j*.066,.435+(1-Math.abs(j))*.088,0,.074,.207,.074,j?green:0x7eaf51,0,0,-j*.477)
     }
   }else if(type==='rocks'||type==='tooth'){
     for(let i=-1;i<=1;i++){
       if(type==='rocks'){
         b.blob(i*.322,.273,0,.16,.222+.071*Math.cos(i*3+seed),.166,[0xb99378,0x6b5952,0xa6bdc2][i+1],.144,i*.24,.286)
         box(i*.322,.085,.221,.239,.052,.089,white,-.424)
       }else{
         for(const s of sides)b.cyl(i*.33+s*.056,.193,0,.064,.023,.267,white,8,0,0,-s*.171)
         b.ball(i*.33,.407,0,.146,.151,.128,white)
       }
     }
   }else if(type==='scope'||type==='survey'||type==='camera'){
     for(const u of [-1,0,1])leg([u*.297,.053,u?.167:-.267],[0,.516,0],gold,.031)
     b.cyl(0,.525,0,.094,.076,.072,ink)
     if(type==='scope'){
       b.rod([-.319,.417,0],[.416,.958,0],.153,.081,white,16)
       b.rod([.38,.933,0],[.47,.996,0],.156,.151,ink,16)
     }else{
       box(0,.687,0,.376,.263,.234,type==='survey'?gold:ink)
       b.cyl(0,.683,.142,.102,.117,.195,ink,12,PI/2)
       b.cyl(0,.683,.25,.083,.09,.036,sky,12,PI/2)
     }
   }else if(type==='bridge'||type==='frame'||type==='loom'){
     const tall=type==='bridge'?.371:.663
     for(const s of sides){
       for(const v of sides)box(v*.464,tall*.5+.061,s*.2,.045,tall,.054,accent)
       box(0,tall+.076,s*.2,1.022,.063,.081,copper)
       for(let j=0;j<8;j++){
         const a=-.462+j*.116
         leg([a,j%2?tall+.05:.079,s*.2],[a+(type==='loom'?0:.116),j%2?.079:tall+.05,s*.2],j%2?red:gold,.012)
       }
     }
     if(type==='bridge')box(0,.105,0,1.075,.068,.507,white)
     else for(const s of sides)box(s*.467,tall+.092,0,.081,.058,.48,copper)
   }else if(type==='orbit'){
     leg([0,.05,0],[0,.517,0])
     b.ball(0,.533,0,.17,.17,.17,gold)
     b.ring(0,.533,0,.419,.019,accent,.521,.317,0,28)
     b.ring(0,.533,0,.332,.014,red,1.154,-.277,0,28)
     b.ball(.382,.628,-.071,.062,.062,.062,sky)
   }else if(type==='lens'||type==='wave'){
     for(let i=-4;i<=4;i++){
       const h=.463+.213*Math.sin(i*.959+seed)
       if(type==='wave'){
         leg([i*.104,.054,0],[i*.104,h,0],copper,.018)
         b.ball(i*.104,h,0,.057,.057,.057,i%2?sky:red)
       }else if(i%3===0){
         leg([i*.145,.053,0],[i*.145,.474,0])
         b.ring(i*.145,.522,0,.179,.023,ink,0,PI/2)
         b.ball(i*.145,.522,0,.037,.168,.168,sky)
       }
     }
     if(type==='lens')leg([-.562,.524,0],[.561,.524,0],red,.008)
   }else if(type==='rotor'){
     b.cyl(0,.399,0,.048,.086,.712,0x94a6ac)
     for(let j=0;j<3;j++){
       const u=j*2*PI/3+.213
       leg([0,.753,.114],[Math.cos(u)*.483,.753+Math.sin(u)*.483,.114],white,.042)
     }
     b.ball(0,.755,.124,.099,.098,.091,red)
   }else if(type==='chart'||type==='screen'){
     box(0,.32,0,.056,.52,.074,ink)
     box(0,.523,0,.979,.611,.086,ink)
     box(0,.533,.046,.918,.545,.023,0x184663)
     for(let j=0;j<8;j++){
       const h=.102+.336*Math.abs(Math.sin(j*1.182+seed))
       if(type==='chart')box((j-3.5)*.105,.297+h*.5,.067,.077,h,.02,j%2?0x76dcb2:gold)
       else box(-.289+h*.432,.315+j*.059,.066,.297+h,.021,.016,j%3?0x76dbfb:gold)
     }
     box(0,.088,.253,.609,.034,.167,0xaebcc2)
   }else if(type==='books'){
     for(let j=0;j<6;j++)box(-.244,.099+j*.079,0,.422,.076,.424,j%2?accent:red,0,j*.083)
     for(let j=0;j<4;j++)box(.109+j*.121,.319,.02,.11,.534,.393,[copper,ink,white,gold][j])
   }else if(type==='road'){
     for(let j=-2;j<=2;j++)box(j*.226,.072,0,.093,.018,.031,white)
     for(let j of sides){
       box(j*.131,.156,j*.168,.416,.151,.175,j<0?red:gold)
       box(j*.131,.231,j*.168,.297,.082,.181,sky)
     }
   }else if(type==='arm'){
     b.cyl(0,.157,0,.157,.223,.211,ink)
     leg([0,.247,0],[.231,.757,0],gold,.081)
     leg([.231,.757,0],[-.35,.597,0],gold,.064)
     b.ball(.231,.757,0,.104,.104,.104,ink)
     for(let s of sides)leg([-.35,.597,0],[-.35+s*.077,.449,0],ink)
   }else{
     for(let i=-1;i<=1;i++){
       b.cyl(i*.326,.236,0,.097,.156,.367,[sky,red,green][i+1],12)
       b.cyl(i*.326,.499,0,.063,.065,.175,white)
       b.cyl(i*.326,.596,0,.076,.078,.056,copper)
     }
   }
 })
}
