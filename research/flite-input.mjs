// Original PracticeWorld adapter. Avoid version-dependent Emscripten runtime string helpers.
/** Allocate a bounded UTF-8 C string, write a terminator, then erase and free it. */
export function withUtf8(module,text,callback){
 if(typeof text!=="string"||!text.trim()||text.length>600||text.includes("\u0000"))throw Error("Invalid text");
 const bytes=new TextEncoder().encode(text);
 const size=bytes.length+1;
 const ptr=module._malloc(size);
 if(!ptr)throw Error("Local voice allocation failed");
 try{
  if(ptr<0||ptr+size>module.HEAPU8.length)throw Error("Invalid allocation");
  module.HEAPU8.set(bytes,ptr);module.HEAPU8[ptr+bytes.length]=0;
  return callback(ptr);
 }finally{
  bytes.fill(0);
  module.HEAPU8.fill(0,ptr,ptr+size);
  module._free(ptr);
 }
}
