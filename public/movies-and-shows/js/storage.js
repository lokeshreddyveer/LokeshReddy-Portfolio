const KEY='frame-library-v1';
export function readLibrary(storage){try{storage ??= globalThis.localStorage;const data=JSON.parse(storage.getItem(KEY)||'{}');return {saved:Array.isArray(data.saved)?data.saved.filter(v=>typeof v==='string'):[],favorites:Array.isArray(data.favorites)?data.favorites.filter(v=>typeof v==='string'):[]};}catch{return {saved:[],favorites:[]};}}
export function writeLibrary(library,storage){try{storage ??= globalThis.localStorage;storage.setItem(KEY,JSON.stringify(library));return true;}catch{return false;}}
export {KEY};
