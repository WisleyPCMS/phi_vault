import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import sharp from 'sharp';

const root=new URL('../',import.meta.url),catalog=JSON.parse(readFileSync(new URL('data/catalog.json',root),'utf8'));

test('4.1.0 songs and Inverted World AT match the pinned resource constants',()=>{
  const expected=[['OMG.DopamnevszEnsEn',[3.5,8.6,15.2]],['STARGAZERS.proxime',[5.5,11.4,16.3,17.3]],['InvertedWorld.ARForest',[5.5,11.2,15.5,16.5]]];
  for(const [id,constants] of expected){
    const song=catalog.songs.find(s=>s.id===id);assert.ok(song,id);
    assert.deepEqual(song.charts.map(c=>c.constant),constants);
    assert.deepEqual(song.charts.map(c=>c.difficulty),['EZ','HD','IN','AT'].slice(0,constants.length));
  }
  assert.equal(catalog.version,'4.1.0');
  assert.equal(catalog.sourceRef,'0635430187de4b80f3b12b8b6e848589a2197301');
});

test('catalog IDs are unique, chart references valid, and all cover assets exist',()=>{
  const songs=new Set(),charts=new Set();
  for(const song of catalog.songs){
    assert.ok(!songs.has(song.id));songs.add(song.id);
    assert.ok(existsSync(new URL('public'+song.artwork,root)),song.artwork);
    for(const chart of song.charts){
      assert.ok(!charts.has(chart.id));charts.add(chart.id);
      assert.equal(chart.id,song.id+'::'+chart.difficulty);assert.equal(chart.songId,song.id);
      assert.ok(Number.isFinite(chart.constant)&&chart.constant>0&&chart.constant<=20);
      assert.equal(chart.level,Math.floor(chart.constant));
    }
  }
  assert.equal(songs.size,329);assert.equal(charts.size,1045);
});

test('new 4.1.0 cover images decode with a useful resolution',async()=>{
  for(const id of ['OMG.DopamnevszEnsEn','STARGAZERS.proxime']){
    const song=catalog.songs.find(s=>s.id===id),metadata=await sharp(readFileSync(new URL('public'+song.artwork,root))).metadata();
    assert.equal(metadata.format,'webp');assert.ok(metadata.width>=512&&metadata.height>=256);
  }
});
