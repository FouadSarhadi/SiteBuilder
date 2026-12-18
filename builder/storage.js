'use strict';
// Deliberately separate from every legacy editor storage key.
const WPSceneStorage=(()=>{
 const KEY='web-palette-unified-scene-v1',LIMIT=WPScene.sceneLimit;
 function decode(raw){if(typeof raw!=='string'||raw.length>LIMIT)throw Error('Project exceeds the supported size');return WPScene.validate(JSON.parse(raw))}
 function load(){try{const raw=localStorage.getItem(KEY);return {doc:raw===null?null:decode(raw),error:null}}catch(e){return {doc:null,error:'Saved scene could not be opened. Import a valid backup or start a new draft.'}}}
 function save(doc){try{const raw=JSON.stringify(WPScene.validate(doc));if(raw.length>LIMIT)throw Error('Size limit');localStorage.setItem(KEY,raw);return null}catch(e){return 'Scene not saved in this browser. Download a JSON backup.'}}
 return {KEY,LIMIT,decode,load,save}
})();