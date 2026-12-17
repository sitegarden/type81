(()=>{
const $=s=>document.querySelector(s), colors=['#bba9ea','#eec3d9','#a5d8d0','#f0d29b','#a9c9ed'];
const tips=[
['話しながら考えたい','話す時間と一人の時間を分けたい','先に一人で考えたい','集まる前に話題を送っておこう。その場で出た案も、後から届いた意見も拾いやすくなるよ。'],
['具体例から入りたい','実例と可能性を行き来したい','まず可能性を広げたい','「例えば？」と「もしも？」を一回ずつ。新しい案を一つ、実際に試せる形にしてみよう。'],
['理由を整理したい','理由と気持ちを一緒に考えたい','気持ちを大切にしたい','悩みを聞くときは「今は聞いてほしい？ 一緒に解決策を考える？」と確認してみよう。'],
['事前に決めたい','必要なところだけ決めたい','その場で選びたい','一緒に出かけるなら、待ち合わせだけ決めて寄り道の時間を空けておくのもあり。']];
function compare(a,b){
const pick=(t,id)=>'<label>'+id+'<select>'+types.map(k=>'<option '+(k===t?'selected':'')+' value="'+k+'">'+k+'　'+name(k)+'</option>').join('')+'</select></label>';
app.innerHTML='<div class="eyebrow">TYPE 81 / COMPARE</div><h1>ふたりのタイプ</h1><p>比べたい2つのタイプを選んでね。選んだ組み合わせはこのページのURLで共有できます。</p><div class="grid picks">'+pick(a,'ひとり目')+pick(b,'ふたり目')+'</div><div id="diff"></div>';
const [l,r]=app.querySelectorAll('select');
function draw(){
a=l.value;b=r.value;history.replaceState(null,'','#compare/'+a+'/'+b);
$('#diff').innerHTML='<h2 class="section">共通する軸は '+[...a].filter((v,i)=>b[i]===v).length+' / 4</h2><p class="muted">一致した数は相性の点数ではありません。</p>'+axes.map((x,i)=>'<article class="panel pair"><h3>'+x.name+'　<span class="chip">'+(a[i]===b[i]?'共通':'違い')+'</span></h3><div class="duo">'+[a,b].map(t=>'<div><b>'+t[i]+' · '+x.labels[x.letters.indexOf(t[i])]+'</b><br>'+tips[i][x.letters.indexOf(t[i])]+'</div>').join('')+'</div><p>'+(a[i]===b[i]?['会話のペースが近そう。忙しい日の連絡頻度も話してみよう。','話の入り口が似ていそう。最近気になったことを一つずつ紹介してみよう。','判断の基準が近そう。意見が割れたら、何を優先したか聞いてみよう。','予定の立て方が似ていそう。どちらが予約するかも決めておくと安心。'][i]:tips[i][3])+'</p></article>').join('')+'<div class="actions">'+[...new Set([a,b])].map(t=>'<a class="btn secondary" href="#type/'+t+'">'+t+' の解説</a>').join('')+'</div>'}
l.onchange=r.onchange=draw;draw()
}
function poster(t){
let c=document.createElement('canvas');c.width=1080;c.height=1200;let g=c.getContext('2d');
function rect(x,y,w,h,r,f){g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function write(s,x,y,z,f='#312946'){g.font='bold '+z+'px system-ui,sans-serif';g.fillStyle=f;g.fillText(s,x,y,850)}
rect(0,0,1080,1200,0,'#eee9ff');rect(45,45,990,1110,55,'white');write('TYPE 81',110,175,54,'#6552ad');
g.save();g.translate(745,120);g.rotate(-.09);for(let i=0;i<81;i++)rect(i%9*23,Math.floor(i/9)*23,18,18,5,colors[(i%9+Math.floor(i/9))%5]);g.restore();
write(t,100,444,193,'#6552ad');write(name(t),110,555,68);
axes.forEach((x,i)=>{let y=666+100*i;rect(104,y-57,870,82,20,'#f7f5ff');write(t[i],134,y,46,'#6552ad');write(x.desc[x.letters.indexOf(t[i])],214,y,33)});
write('type81.yuruori.com',110,1096,34,'#6552ad');
let box=$('#poster');box.hidden=false;box.querySelector('img').src=box.querySelector('a').href=c.toDataURL();box.scrollIntoView({block:'nearest'})
}
function render(){
let [h,a,b]=location.hash.slice(1).split('/');
if(h==='compare'){compare(types.includes(a)?a:last?.type||'EATD',types.includes(b)?b:'INFP');return}
if($('.hero')){
if(restoreDraft()&&answers.some(v=>v!==null)){$('#start').insertAdjacentHTML('beforebegin','<a class="btn" href="#quiz">'+(step+1)+'問目から再開</a>');$('#start').textContent='最初から診断';$('#start').className='secondary'}
$('.hero h1').innerHTML='16タイプの、<br><span>その先へ。</span>';
$('.hero p').textContent='外向と内向、どっちも自分らしい。そんな「真ん中」も含めた、4つの軸と81通りの性格診断。';
$('.t81-intro .btn').href='#compare';$('.t81-intro .btn').textContent='ふたりのタイプを比較';
}
if($('.result')){
let t=$('.typecode').textContent;
$('.result').insertAdjacentHTML('beforeend','<div class="actions"><button id="image81">結果カードを作る</button><a class="btn secondary" href="#compare/'+t+'/'+(last&&last.type!==t?last.type:t==='INFP'?'EATD':'INFP')+'">タイプを比較</a></div><div hidden id="poster"><img alt="タイプカード"><a class="btn" download="TYPE81-'+t+'.png">PNGを保存</a><p class="muted">スマホでは画像の長押しでも保存できます。</p></div>');
$('#image81').onclick=()=>poster(t);
if($('.meter')){$('.result').after($('.meter').parentElement);$('.meter').parentElement.querySelectorAll('.meter').forEach((el,i)=>el.querySelector('.chip').append('　'+(last.scores[i]>0?'+':'')+last.scores[i]))}
}
}
window.addEventListener('hashchange',render);render()
})();
