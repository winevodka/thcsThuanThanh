'use client';
import {useEffect,useState} from 'react';
import {initializeApp,getApps} from 'firebase/app';
import {getDatabase,ref,onValue} from 'firebase/database';
const names=['Bình thường','Mức 1 – Theo dõi','Mức 2 – Cảnh báo','Mức 3 – Nguy hiểm'];
const colors=['#14b8a6','#22c55e','#eab308','#ef4444'];
export default function Page(){
 const [data,setData]=useState(null),[history,setHistory]=useState([]),[error,setError]=useState(''),[now,setNow]=useState(0),[connected,setConnected]=useState(false);
 useEffect(()=>{setNow(Date.now());const timer=setInterval(()=>setNow(Date.now()),1000);let off=()=>{},off2=()=>{};try{
 const config={apiKey:process.env.NEXT_PUBLIC_FIREBASE_API_KEY,databaseURL:process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,projectId:process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID};
 if(!config.databaseURL || config.databaseURL.includes('YOUR_DATABASE'))throw Error('Chưa cấu hình Firebase trong .env.local');
 const app=getApps()[0]||initializeApp(config);const db=getDatabase(app);
 off=onValue(ref(db,'water'),s=>{const d=s.val();if(!d){setData(null);return;}if(!Number.isInteger(d.level)||d.level<0||d.level>3||!Number.isFinite(d.timestamp)||![d.sensor1,d.sensor2,d.sensor3].every(v=>Number.isFinite(v)&&v>=0&&v<=4095)){setError('Dữ liệu cảm biến không hợp lệ');setData(null);return;}setError('');setData(d);setHistory(h=>h.some(x=>x.timestamp===d.timestamp)?h:[...h,d].slice(-60));},e=>setError(e.message));
 off2=onValue(ref(db,'.info/connected'),s=>setConnected(s.val()===true));
 }catch(e){setError(e.message)}return()=>{clearInterval(timer);off();off2()};},[]);
 const level=data?.level??0, color=colors[level], age=now-(data?.timestamp??0),online=!!data&&connected&&!error&&age>=-10000&&age<20000;
 return <main><header><div><small>HỆ THỐNG IOT • STEM THCS THUẬN THÀNH</small><h1>HỆ THỐNG CẢNH BÁO LỤT <span>Water Monitor</span></h1><p>Trạm giám sát và cảnh báo ngập lụt</p></div><b className="pill">{online?'● ESP32 Online':'○ ESP32 chưa kết nối / mất tín hiệu'}</b></header>
 {error&&<p role="alert">{error}</p>}{data&&!online&&<p role="alert">Dữ liệu cũ — không sử dụng để đánh giá tình trạng hiện tại.</p>}
 <section className="hero" style={{'--accent':color}}><div><small>TRẠNG THÁI {online?'HIỆN TẠI':'GẦN NHẤT'}</small><h2>{data?names[level]:'Đang chờ dữ liệu'}</h2><p>{data?`Mức ${level}/3`:'Chưa nhận dữ liệu ESP32'}</p><div className="meter">{[1,2,3].map(i=><i key={i} style={{background:data&&level>=i?colors[i]:'#334155'}}/>)}</div><p>Cập nhật: {data?new Date(data.timestamp).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'—'}</p></div><div className="tank"><div className="water" style={{height:`${data?level/3*100:0}%`,background:color}}/><strong>{data?Math.round(level/3*100)+'%':'—'}</strong></div></section>
 <section className="sensors">{[1,2,3].map((n,i)=>{const v=data?.['sensor'+n],wet=v!=null&&v<(data.threshold??2500);return <article key={n}><small>CẢM BIẾN {n} • {['THẤP','GIỮA','CAO'][i]}</small><h2>{v??'—'} <small>ADC</small></h2><progress max="4095" value={v??0}/><p style={{color:wet?'#38bdf8':'#94a3b8'}}>{v==null?'Chờ dữ liệu':wet?'● Có nước':'○ Khô'}</p></article>})}</section>
 <article><h3>Biểu đồ cảm biến theo thời gian</h3><p>60 mẫu gần nhất kể từ khi mở trang • ADC 0–4095</p><svg viewBox="0 0 640 220" role="img" aria-label="Biểu đồ ADC ba cảm biến" style={{width:'100%'}}>{[0,1000,2000,3000,4095].map(v=><g key={v}><line x1="42" x2="630" y1={200-v/4095*180} y2={200-v/4095*180} stroke="#334155"/><text x="0" y={204-v/4095*180} fill="#94a3b8" fontSize="11">{v}</text></g>)}{[1,2,3].map((n,i)=><polyline key={n} fill="none" stroke={colors[i+1]} strokeWidth="2.5" points={history.map((d,j)=>`${42+j/Math.max(1,history.length-1)*588},${200-d['sensor'+n]/4095*180}`).join(' ')}/>)}</svg><div className="legend">{[1,2,3].map(n=><span key={n} style={{color:colors[n]}}>● Sensor {n}</span>)}</div></article><footer>GreenEye • Mực nước % là tỷ lệ cấp cảnh báo, không phải phép đo chiều cao thực tế.</footer></main>
}
