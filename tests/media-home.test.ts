import test from 'node:test';
import assert from 'node:assert/strict';
import {validImage,validVideo,posterFor,uploadPath} from '../src/lib/media';
import {homeLayout} from '../src/lib/home';
import {initialState} from '../src/lib/catalog';
const blob='https://abc123xyz.public.blob.vercel-storage.com';

test('photos: catalogue files and admin uploads are accepted, other hosts are not',()=>{
 assert.ok(validImage('/images/corset/01.jpg'));
 assert.ok(validImage(`${blob}/images/look-AbC123.jpg`));
 assert.ok(validImage('https://images.unsplash.com/x.jpg',['images.unsplash.com']));
 for(const bad of ['https://evil.example.com/x.jpg',`${blob}/images/x.svg`,'http://abc.public.blob.vercel-storage.com/x.jpg','/images/../secret.jpg','javascript:alert(1)','https://abc.public.blob.vercel-storage.com.evil.com/x.jpg'])assert.equal(validImage(bad),false,bad);
});

test('films: shipped films and uploaded films only; posters fall back sensibly',()=>{
 assert.ok(validVideo('/videos/corset.mp4'));assert.ok(validVideo(`${blob}/videos/new-look-Xy.mp4`));
 assert.equal(validVideo('https://evil.example.com/a.mp4'),false);assert.equal(validVideo(`${blob}/videos/a.exe`),false);
 assert.equal(posterFor({video:'/videos/corset.mp4'}),'/videos/corset-poster.jpg');
 assert.equal(posterFor({video:`${blob}/videos/a.mp4`}),undefined);
 assert.equal(posterFor({video:`${blob}/videos/a.mp4`,videoPoster:`${blob}/images/p.jpg`}),`${blob}/images/p.jpg`);
 assert.equal(uploadPath('images','My Photo (1).JPG'),'images/my-photo-1-.jpg');
});

test('home page follows the owner’s choices and falls back when a choice no longer fits',()=>{
 const s=initialState(),products=s.products;
 const plain=homeLayout(products,undefined);
 assert.deepEqual(plain.films.map(p=>p.id),products.filter(p=>p.video).slice(0,4).map(p=>p.id));
 assert.equal(plain.studyImage,'/images/corset/06.jpg');assert.deepEqual(plain.editorial.map(e=>e.product.id),['wnc-sunflower-01','wnc-maroon-01']);
 const chosen=homeLayout(products,{heroIds:['wnc-maroon-01','wnc-corset-01','wnc-block-print-01'],studyImage:'/images/corset/02.jpg',editorial:[{productId:'wnc-mint-tunic-01',image:'/images/mint-tunic/02.jpg'},{productId:'wnc-sunflower-01',image:`${blob}/images/new.jpg`}]});
 assert.deepEqual(chosen.films.map(p=>p.id),['wnc-maroon-01','wnc-corset-01'],'a look without a film is skipped');
 assert.equal(chosen.studyImage,'/images/corset/02.jpg');
 assert.deepEqual(chosen.editorial.map(e=>[e.product.id,e.image]),[['wnc-mint-tunic-01','/images/mint-tunic/02.jpg'],['wnc-sunflower-01',`${blob}/images/new.jpg`]]);
 products.find(p=>p.id==='wnc-maroon-01')!.archived=true;
 const stale=homeLayout(products,{heroIds:['wnc-maroon-01'],studyImage:'/images/corset/04.jpg',editorial:[{productId:'wnc-maroon-01',image:'/images/maroon/01.jpg'}]});
 assert.deepEqual(stale.films.map(p=>p.id),products.filter(p=>p.video&&!p.archived).slice(0,4).map(p=>p.id),'archived look falls back to defaults');
 assert.equal(stale.studyImage,'/images/corset/06.jpg','a removed photo falls back');
 assert.equal(stale.editorial[0].product.id,'wnc-sunflower-01');
});

test('group photographs default to the shoot and follow the owner once saved',()=>{
 const products=initialState().products;
 assert.ok(homeLayout(products,undefined).group.includes('/images/group/01.jpg'));
 assert.deepEqual(homeLayout(products,{groupPhotos:['/images/group/03.jpg',`${blob}/images/team.jpg`,'https://evil.example.com/x.jpg']}).group,['/images/group/03.jpg',`${blob}/images/team.jpg`]);
 assert.deepEqual(homeLayout(products,{groupPhotos:[]}).group,[],'an emptied list stays empty');
});

test('home page film: the original by default, an uploaded film once chosen, the original again if it is unusable',()=>{
 const products=initialState().products;
 const plain=homeLayout(products,undefined).brandFilm;
 assert.deepEqual(plain,{video:'/videos/home-film.mp4',mobile:'/videos/home-film-720.mp4',poster:'/videos/home-film-poster.jpg'});
 const mine=homeLayout(products,{brandFilm:{video:`${blob}/videos/spring-Ab1.mp4`,poster:`${blob}/images/still.jpg`}}).brandFilm;
 assert.deepEqual(mine,{video:`${blob}/videos/spring-Ab1.mp4`,poster:`${blob}/images/still.jpg`},'an uploaded film has no phone version');
 assert.equal(homeLayout(products,{brandFilm:{video:`${blob}/videos/spring-Ab1.mp4`}}).brandFilm.poster,undefined);
 assert.deepEqual(homeLayout(products,{brandFilm:{video:'https://evil.example.com/a.mp4'}}).brandFilm,plain);
 assert.deepEqual(homeLayout(products,{brandFilm:{video:`${blob}/videos/a.mp4`,poster:'https://evil.example.com/p.jpg'}}).brandFilm.poster,undefined);
});
