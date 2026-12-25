import {test} from 'node:test';
import assert from 'node:assert/strict';
import {objectArray} from '../server/json-array.js';
function response(raw,size=3){const bytes=new TextEncoder().encode(raw);let offset=0;return new Response(new ReadableStream({pull(c){if(offset>=bytes.length){c.close();return;}c.enqueue(bytes.slice(offset,offset+size));offset+=size;}}));}
async function collect(r,options){const result=[];for await(const row of objectArray(r,options))result.push(row);return result;}
test('streamed catalog handles split UTF-8, quotes, escapes, and nested fields',async()=>{const data=[{name:'Shōgun 😀',plot:'braces {[,]}, quotes " and slash \\',nested:[{a:1}]},{id:2}];assert.deepEqual(await collect(response(JSON.stringify(data),1)),data);assert.deepEqual(await collect(response(' [] \n')),[]);});
test('streamed catalog rejects truncation, trailing commas, junk, and excessive items',async()=>{for(const raw of ['[{}','[{},]','[{}]junk','{}','[1]','[{bad}]'])await assert.rejects(collect(response(raw)),/unreadable/);await assert.rejects(collect(response('[{"x":"abcdef"}]'),{maxItemBytes:5}),/entry is too large/);await assert.rejects(collect(response('[{"x":"abcdef"}]'),{maxBytes:5}),/response is too large/);});
