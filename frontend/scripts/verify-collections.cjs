// From frontend: node scripts/verify-collections.cjs
const assert=require("node:assert/strict");
const read=name=>require("../src/data/"+name+".json");
const iso=read("iso-numeric"), index=read("atlasIndex"), profiles=read("archiveProfiles");
const africa=read("atlasAfrica"),world=read("atlasWorld");
const docs=read("documentReadings"),links=Object.values(read("diasporaIndex")).filter(v=>!v.origins&&v.code);
const count=o=>Object.keys(o).length;
assert.equal(count(iso),249);
assert.equal(count(africa)+count(world),count(index));
assert.deepEqual(Object.keys({...africa,...world}).sort(),Object.keys(index).sort());
let stats=0,related=0;
for(const [code,[group,n,l,s]] of Object.entries(index)){
 const row=(group===2?world:africa)[code];
 assert.ok(row&&iso[code],code);
 const sum=(...keys)=>keys.reduce((a,k)=>a+(row[k]?.length||0),0);
 assert.equal(sum("stories","so","la"),n,code);
 assert.equal(sum("work","wals"),l,code);
 assert.equal(sum("as","un"),s,code);
 if(group===0)assert.ok(row.stories?.length,code);
 if(profiles[code]===3){
   stats++;
   const found=links.some(v=>v.code===code);
   if(found)related++;
   assert.ok(found||docs[code],"Missing reading for "+code);
 }
}
for(const v of [...Object.values(docs),...read("asiaSelection")]){
 for(const key of ["fr","en","body","bodyEn","source","url"])assert.ok(v[key]?.trim(),v.code+" "+key);
 assert.equal(new URL(v.url).protocol,"https:");
}
for(const [file,min] of [["livingHeritage",32],["fullChapters",63]]){
 const data=read(file);
 assert.ok(count(data)>=min);
 for(const [id,v] of Object.entries(data))assert.ok(v.titleEn&&v.bodyEn?.length,id);
}
console.log({archives:count(index),countsChecked:count(index)*3,stats,related,readings:count(docs),asia:read("asiaSelection").length});
