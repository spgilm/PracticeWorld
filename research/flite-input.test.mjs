import {test} from "node:test";
import assert from "node:assert/strict";
import {withUtf8} from "./flite-input.mjs";
function mock(){return {HEAPU8:new Uint8Array(4096).fill(99),_malloc:n=>16,_free(p){this.freed=p;}};}
test("UTF-8 bytes and NUL are correct and erased after use",()=>{const m=mock();const b=new TextEncoder().encode("Café — hello");assert.equal(withUtf8(m,"Café — hello",p=>{assert.deepEqual(m.HEAPU8.slice(p,p+b.length),b);assert.equal(m.HEAPU8[p+b.length],0);return 42;}),42);assert.equal(m.freed,16);assert.ok(m.HEAPU8.slice(16,17+b.length).every(x=>x===0));});
test("allocation is released after synthesis error",()=>{const m=mock();assert.throws(()=>withUtf8(m,"hello",()=>{throw Error("failure");}));assert.equal(m.freed,16);assert.ok(m.HEAPU8.slice(16,22).every(x=>x===0));});
test("rejects NUL and excessive input before allocating",()=>{const m=mock();m._malloc=()=>{throw Error("must not allocate");};assert.throws(()=>withUtf8(m,"bad\u0000text",()=>{}),/Invalid text/);assert.throws(()=>withUtf8(m,"x".repeat(601),()=>{}),/Invalid text/);});
