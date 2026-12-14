const fs=require('node:fs'), {buildSync}=require('esbuild');
const read=x=>fs.readFileSync(x,'utf8');
const font=name=>fs.readFileSync('node_modules/@fontsource-variable/'+name+'/files/'+name+'-latin-wght-normal.woff2').toString('base64');
const lib='import * as THREE from "three"; import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";\n';
const files=['library','training','timeline','motion','athlete','fallback','renderer','app'];
let source=lib+files.map(file=>read(file+'.js')).join('\n;\n');
const js=buildSync({stdin:{contents:source,resolveDir:__dirname},legalComments:'inline',format:'iife',bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text;
const styles=read('style.css').replaceAll('__HEADFONT__',font('manrope')).replaceAll('__BODYFONT__',font('dm-sans'));
const notices=['three','@fontsource-variable/manrope','@fontsource-variable/dm-sans'].map(f=>read('node_modules/'+f+'/LICENSE')).join('\n');
const html=read('index.html').replace('/*CSS*/',()=>styles).replace('/*APP*/',()=>js).replace('</body>',()=>'<template id="notices">'+notices.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body>');
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/Rally.html',html);
console.log('Built offline Rally.html',fs.statSync('dist/Rally.html').size,'bytes');
// Serve the same standalone app on GitHub Pages, with no runtime network dependency.
fs.mkdirSync('docs',{recursive:true});
fs.writeFileSync('docs/index.html',html);
fs.writeFileSync('docs/.nojekyll','');
