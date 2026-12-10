import { test } from 'node:test';
import assert from 'node:assert/strict';
import { qualifiesIrishProteinSwap, diverseProteinSwaps } from './irishProteinSwaps';
import type { SwapProfile } from './engine';
const original: SwapProfile = { score:45,band:'Poor',protein:25.6,sugar:17.1,fibre:10.7,saturatedFat:7.4,salt:0.99,calories:488,ingredientCount:20,additiveCount:2,sweetenerCount:0,nonFood:false };
test('All Real qualifies by score and protein without a lower sugar claim',()=>assert.ok(qualifiesIrishProteinSwap(original,{...original,score:74,protein:33,sugar:20})));
test('OAC peanut and maple qualify as higher scoring protein snacks',()=>{
 for (const protein of [24,21.7]) assert.ok(qualifiesIrishProteinSwap(original,{...original,score:72,protein}));
});
test('Sibly lower protein balls and OAC cranberry do not replace the protein bar',()=>{
 for (const protein of [16.6,16.67,20]) assert.equal(qualifiesIrishProteinSwap(original,{...original,score:70,protein}),false);
});
test('equal scores, missing protein and non-food never qualify',()=>{
 for(const candidate of [{...original},{...original,score:74,protein:null},{...original,score:74,nonFood:true}]) assert.equal(qualifiesIrishProteinSwap(original,candidate),false);
});
test('each maker gets a slot before repeated flavours',()=>assert.deepEqual(diverseProteinSwaps([{brand:'All Real',id:1},{brand:'ALL REAL',id:2},{brand:'OAC',id:3}]).map(p=>p.id),[1,3,2]));
test('Jo’s current protein balls and Power Slice cannot replace the Nature Valley protein content',()=>{
 for (const protein of [11.93,17.7]) assert.equal(qualifiesIrishProteinSwap(original,{...original,score:74,protein}),false);
});
test('makers alternate throughout the visible choices',()=>assert.deepEqual(diverseProteinSwaps([{brand:'All Real',id:1},{brand:'All Real',id:2},{brand:'All Real',id:3},{brand:'OAC',id:4},{brand:'OAC',id:5}]).map(p=>p.id),[1,4,2,5,3]));
test('reviewed highest-protein Jo’s and Sibly snacks qualify without changing other brands',()=>{
 assert.ok(qualifiesIrishProteinSwap(original,{...original,score:55,protein:17.7},'0299001000140'));
 assert.ok(qualifiesIrishProteinSwap(original,{...original,score:73,protein:16.67},'0781005099663'));
 assert.equal(qualifiesIrishProteinSwap(original,{...original,score:73,protein:16.67},'other'),false);
});
test('reviewed snacks still need score gain, minimum protein and food eligibility',()=>{
 for (const changes of [{score:52},{protein:15.9},{nonFood:true},{protein:null}])
  assert.equal(qualifiesIrishProteinSwap(original,{...original,score:73,protein:17.7,...changes},'0299001000140'),false);
});
