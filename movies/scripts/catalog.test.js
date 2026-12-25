import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mockTitles} from '../../public/movies-and-shows/js/mock-data.js';
import {selectTitles,orderTitles,RemoteCatalogProvider} from '../../public/movies-and-shows/js/catalog.js';
import {readLibrary,writeLibrary} from '../../public/movies-and-shows/js/storage.js';
test('search combines with type and genre and supports cast',()=>{assert.equal(selectTitles(mockTitles,{view:'movie',genre:'Sci-Fi',query:'  anne hathaway  '})[0].title,'Interstellar');assert.equal(selectTitles(mockTitles,{view:'tv',query:'Anne Hathaway'}).length,0);});
test('watchlist filtering and score sorting do not mutate the catalog',()=>{assert.equal(selectTitles(mockTitles,{view:'watchlist',saved:['tv-1396']})[0].title,'Breaking Bad');assert.equal(orderTitles(mockTitles,'top')[0].title,'Breaking Bad');assert.equal(mockTitles[0].title,'Dune: Part Two');});
test('corrupt storage and failed writes are handled',()=>{assert.deepEqual(readLibrary({getItem:()=>'{broken'}),{saved:[],favorites:[]});assert.deepEqual(readLibrary({getItem:()=>JSON.stringify({saved:['movie-1',3],favorites:null})}),{saved:['movie-1'],favorites:[]});assert.equal(writeLibrary({saved:[],favorites:[]},{setItem(){throw new Error('blocked');}}),false);});
test('remote catalog propagates HTTP errors and rejects malformed data',async()=>{const original=globalThis.fetch;try{globalThis.fetch=async()=>({ok:false,status:503,json:async()=>({error:{message:'Unavailable (503)',code:'PROVIDER_UNAVAILABLE'}})});await assert.rejects(new RemoteCatalogProvider().list(),/503/);globalThis.fetch=async()=>({ok:true,json:async()=>({results:[]})});await assert.rejects(new RemoteCatalogProvider().list(),/Invalid/);}finally{globalThis.fetch=original;}});
