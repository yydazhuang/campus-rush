import * as T from 'three'
import {writeFileSync} from 'node:fs'
import {builder} from '../src/architecture.js'
import {makeContemporary} from '../src/contemporary.js'
import {makeHeritage} from '../src/heritage.js'
import {makeFaculty} from '../src/faculties.js'
import {sites} from '../src/atlas.js'
// Signs live outside of the building mesh. No canvas pixels are needed for bounds.
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},fillRect(){}})})}
const heights=sites.map(site=>{
 const o=builder(site,new T.Group(),()=>{})
 makeFaculty(o)||makeHeritage(o)||makeContemporary(o)
 return Number(o.finish().geometry.boundingBox.max.y.toFixed(3))
})
writeFileSync(new URL('../data/landmark-heights.json',import.meta.url),JSON.stringify(heights)+'\n')
