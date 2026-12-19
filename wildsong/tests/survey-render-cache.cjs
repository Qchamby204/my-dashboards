'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'..','charts.js'),'utf8');
const draws=[],created=[];
const c=vm.createContext({assert,source:{width:930,height:654},console,document:{createElement(){
 const image={getContext:()=>({drawImage:(...args)=>draws.push(args)})};created.push(image);return image
}},contour:()=>c.source});
vm.runInContext('let miniRelief=null;'+src.slice(src.indexOf('function surveyBase'),src.indexOf('function paintSurvey')),c);
const miniature={width:284,height:200};
const a=c.surveyBase(miniature,true);
assert.equal(a.width,284);assert.equal(a.height,200);
assert.equal(c.surveyBase(miniature,true),a);
assert.equal(draws.length,1);
assert.equal(c.surveyBase(miniature,false),c.source,'full chart remains full resolution');
assert.equal(draws.length,1);
const other={width:350,height:250};assert.notEqual(c.surveyBase(other,true),a);
assert.equal(draws.length,2);
c.source={width:930,height:654};assert.notEqual(c.surveyBase(other,true),a);assert.equal(draws.length,3);
assert.equal(c.surveyBase(other,false),c.source);
console.log('Mini chart scales exactly once per relief and size; full chart and changed relief use current source.');
