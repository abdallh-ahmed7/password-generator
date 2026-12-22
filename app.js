const $=id=>document.getElementById(id);
function pool(){
  let p='';
  if($('upper').checked)p+='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if($('lower').checked)p+='abcdefghijklmnopqrstuvwxyz';
  if($('digits').checked)p+='0123456789';
  if($('symbols').checked)p+='!@#$%^&*()-_=+[]{};:,.<>?';
  if($('ambiguous').checked)p=p.replace(/[l1IO0]/g,'');
  return p;
}
function generate(){
  const chars=pool(), len=+$('length').value;
  if(!chars){$('password').textContent='اختار نوع حروف واحد على الأقل';return}
  // Rejection sampling: plain % would slightly favour the first characters.
  const limit=Math.floor(4294967296/chars.length)*chars.length;
  const rand=new Uint32Array(1);
  let pw='';
  while(pw.length<len){
    crypto.getRandomValues(rand);
    if(rand[0]<limit)pw+=chars[rand[0]%chars.length];
  }
  $('password').textContent=pw;
  const bits=len*Math.log2(chars.length);
  const pct=Math.min(100,bits/128*100);
  $('fill').style.width=pct+'%';
  $('fill').style.background=bits<50?'#c0392b':bits<80?'#e67e22':'var(--ok)';
  $('strength').textContent=`القوة: ${bits<50?'ضعيفة':bits<80?'متوسطة':bits<110?'قوية':'قوية جدًا'} (${Math.round(bits)} بت)`;
}
$('length').oninput=()=>{$('len-val').textContent=$('length').value;generate()};
document.querySelectorAll('.opts input').forEach(i=>i.onchange=generate);
$('generate').onclick=generate;
$('copy').onclick=async()=>{
  const text=$('password').textContent;
  if(!pool())return;
  let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}
  catch(e){
    const ta=document.createElement('textarea');
    ta.value=text;document.body.appendChild(ta);ta.select();
    try{ok=document.execCommand('copy')}catch(e2){ok=false}
    ta.remove();
  }
  $('copy').textContent=ok?'اتنسخت':'فشل النسخ، انسخها يدويًا';
  setTimeout(()=>$('copy').textContent='نسخ',2000);
};
generate();
