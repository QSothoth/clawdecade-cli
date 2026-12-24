import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../docs/query-check.html',import.meta.url),'utf8');
const script=html.split('<script>')[1].split('</script>')[0];
const { readTable, analyze }=vm.runInNewContext(script.slice(0,script.indexOf('const labels='))+';({readTable,analyze})');
const head='Top queries,Clicks,Impressions,Position\n';

test('separates wording, word order, cutoffs and search operators',()=>{
 const data=readTable(head+'one two,1,20,8\ntwo one,3,40,7.8\nsite:example.org,0,500,3\nthree,2,10,20\nfour,0,9,2\nfive,0,25,20.1');
 const rows=analyze(data,'ONE-Two',10,20);
 assert.equal(rows[0].query,'three');
 assert.deepEqual(Object.fromEntries(rows.map(r=>[r.query,r.type])),{
  'one two':'exact','two one':'related','site:example.org':'special',three:'review',four:'low',five:'low'
 });
});

test('handles quotes, BOM, thousands, extra columns and tab-separated Chinese headers',()=>{
 const rows=readTable('\uFEFFTop queries,Clicks,Impressions,CTR,Position\r\n"bike, blue",2,"1,333",0.2%,18.5\r\n"""road bike""",2,50,4%,8');
 assert.equal(rows[0].query,'bike, blue');
 assert.equal(rows[0].impressions,1333);
 assert.equal(rows[1].query,'"road bike"');
 assert.equal(readTable('查询\t点击次数\t展示次数\t平均排名\n示例\t1\t10\t3.4')[0].position,3.4);
});

test('rejects partial, duplicate, malformed and cross-period input',()=>{
 for(const data of ['','page,clicks,impressions,position\ntest,1,2,3',head+'one,2,1,3',head+'one,1,2,3\none,1,3,4',head+'one,1,2,',head+'one,1,2,0',head+'one,-2,4,1',head+'"test,1,2,4','query,clicks,clicks,impressions,position\ntest,1,1,2,3',head+'one,1,2,3,4'])assert.throws(()=>readTable(data));
});

test('offline file disallows connections and active injection sinks',()=>{
 assert.match(html,/connect-src 'none'/);
 assert.doesNotMatch(script,/innerHTML|document\.write|localStorage|sessionStorage|sendBeacon|fetch\s*\(|XMLHttpRequest|eval\(/);
 assert.doesNotMatch(html,/<script[^>]+src=|<iframe|<form\b|<img |<link rel="stylesheet"/);
});
