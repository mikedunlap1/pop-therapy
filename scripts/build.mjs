import {rm,mkdir,cp,access} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const exists=async p=>{try{await access(p);return true}catch{return false}};
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});
if(await exists('public/assets/daisy/logo.webp') && await exists('src/vendor/phaser.js')){
 await cp('public','dist',{recursive:true});
}else{
 // Render's existing static release ZIP contains the versioned local graphics and vendored MIT Phaser.
 await rm('.release-tmp',{recursive:true,force:true});
 execFileSync('python3',['-m','zipfile','-e','pop-therapy-v1-built.zip','.release-tmp']);
 await cp('.release-tmp/site','dist',{recursive:true});
 await rm('.release-tmp',{recursive:true,force:true});
}
await cp('src','dist/src',{recursive:true});await cp('index.html','dist/index.html');await import('./cache.mjs');
