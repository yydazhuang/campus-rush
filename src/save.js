import {clamp} from './mesh.js'
import {freshSocial} from './social-model.js'
const storage='ncu-campus-rush-v1'
export const fresh=()=>({
  day:1,minutes:495,cash:320,energy:92,food:80,rep:0,credits:0,weekCredits:0,weekRep:0,
  step:0,club:'',contacts:[],talked:[],attended:false,studied:0,joined:false,deliveries:0,
  snacks:1,drinks:1,outfit:0,nav:null,job:null,best:0,ride:false,speed:0,muted:false,started:false,
  x:0,z:46,bx:2.94,bz:43.6,byaw:-.92,yaw:0,heading:0,
  indoor:null,meal:null,stamps:[],tour:null,destination:null,visited:[],
  errands:{},friendStories:{},sideGuide:null,mealCampus:null,campusId:null,campusDoor:null,campusAim:null,campusFloor:1,electives:[],records:{},social:freshSocial()
})
export function load(){
  try{
    const s=JSON.parse(localStorage.getItem(storage))
    if(s&&Number.isFinite(s.x)&&Number.isFinite(s.z)&&s.day>0&&s.step>=0&&s.step<=8)
      return {...fresh(),...s,social:s.social||{...freshSocial(),version:0},speed:0}
  }catch{}
  return fresh()
}
export function save(s) {
  try {localStorage.setItem(storage,JSON.stringify(s));return true} catch{return false}
}
let sound
export function tone(state,kind='tap'){
  if(state.muted)return
  try{
    sound??=new AudioContext()
    if(sound.state==='suspended')sound.resume()
    const o=sound.createOscillator(),gain=sound.createGain()
    const [a,b,d]=({tap:[520,390,.053],good:[610,950,.13],bad:[244,141,.16],bike:[470,705,.082],jump:[150,355,.18],throw:[182,85,.1]})[kind]
    const now=sound.currentTime
    o.type='sine';o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+d)
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.069,now+.007);gain.gain.exponentialRampToValueAtTime(.0001,now+d)
    o.connect(gain).connect(sound.destination);o.start();o.stop(now+d+.02)
  }catch{}
}
