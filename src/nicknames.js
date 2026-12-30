import lore from '../data/campus-lore.json' with {type:'json'}
import {buildingNames} from './tower-names.js'
import {errands} from './errands.js'
// Display names are independent of both source labels and saved campus IDs.
export const campuses=lore.map(({kind,note,quip},i)=>({school:buildingNames[i][0],short:buildingNames[i][1],kind,lore:note,quip,errand:errands[i]}))
