// The offline file list matches the assets folder. Usage: node tests/offline-list.js
// If it fails, run: node tests/make-offline-list.js
const fs=require('fs'),path=require('path');const {text}=require('./make-offline-list.js');
const now=fs.readFileSync(path.join(__dirname,'..','offline-files.js'),'utf8');
if(now===text){console.log('ok   offline-files.js lists every asset');console.log('all passed')}
else{console.log('FAIL offline-files.js is out of date: run node tests/make-offline-list.js');process.exit(1)}
