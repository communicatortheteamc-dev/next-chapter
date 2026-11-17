import test from 'node:test';
import assert from 'node:assert/strict';
import {comingSoonFor} from '../src/lib/coming-soon';

test('the public domain shows Coming soon; the Vercel link and localhost show the store',()=>{
 for(const h of ['wearnextchapter.com','www.wearnextchapter.com','WearNextChapter.com:443','wearnextchapter.com.'])assert.equal(comingSoonFor(h,'/',{}),true,h);
 for(const h of ['next-chapter.vercel.app','next-chapter-git-main-team.vercel.app','localhost:3000','',null,'evilwearnextchapter.com'])assert.equal(comingSoonFor(h,'/',{}),false,String(h));
});

test('COMING_SOON=off opens the store, and the host list can be changed',()=>{
 assert.equal(comingSoonFor('wearnextchapter.com','/',{COMING_SOON:'off'}),false);
 assert.equal(comingSoonFor('wearnextchapter.com','/',{COMING_SOON:'on'}),true);
 assert.equal(comingSoonFor('shop.example.com','/',{COMING_SOON_HOSTS:'shop.example.com'}),true);
 assert.equal(comingSoonFor('wearnextchapter.com','/',{COMING_SOON_HOSTS:'shop.example.com'}),false);
});

test('sign-in and the admin stay open on the public domain; other pages do not',()=>{
 for(const p of ['/admin','/admin/products','/account'])assert.equal(comingSoonFor('wearnextchapter.com',p,{}),false,p);
 for(const p of ['/','/shop','/products/sunflower-dress','/administrator','/accounts'])assert.equal(comingSoonFor('wearnextchapter.com',p,{}),true,p);
});
