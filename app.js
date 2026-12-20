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
  const rand=new Uint32Array(len);
  crypto.getRandomValues(rand);
  let pw='';
  for(let i=0;i<len;i++)pw+=chars[rand[i]%chars.length];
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
  await navigator.clipboard.writeText($('password').textContent);
  $('copy').textContent='اتنسخت';
  setTimeout(()=>$('copy').textContent='نسخ',1500);
};
generate();
