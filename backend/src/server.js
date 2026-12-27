import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import helmet from 'helmet';
import multer from 'multer';
import {rateLimit} from 'express-rate-limit';
import nodemailer from 'nodemailer';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..');
const dataDir=path.resolve(root,process.env.DATA_DIR||'data');
const uploadDir=path.join(dataDir,'uploads');
const dbPath=path.join(dataDir,'store.json');
fs.mkdirSync(uploadDir,{recursive:true});
const app=express();
app.disable('x-powered-by');
if(process.env.TRUST_PROXY==='true') app.set('trust proxy',1);
app.use(helmet({contentSecurityPolicy:false,crossOriginEmbedderPolicy:false}));
app.use(express.json({limit:'128kb'}));

const slugs=['ram','cpus','storage','servers','laptops','desktops','motherboards','networking','components'];
const categories=[
 ['ram','RAM & Memory','RAM & Arbeitsspeicher','記憶體與 RAM','DDR4 · DDR5 · ECC · RDIMM · LRDIMM'],
 ['cpus','Processors & CPUs','Prozessoren & CPUs','處理器與 CPU','Intel Xeon · Server · Desktop'],
 ['storage','Storage','Speicherlösungen','儲存裝置','SSD · NVMe · HDD'],
 ['servers','Enterprise Servers','Enterprise-Server','企業級伺服器','Rackmount · Components'],
 ['laptops','Business Laptops','Business-Laptops','商務筆電','Business notebooks'],
 ['desktops','Desktop PCs','Desktop-PCs','桌上型電腦','Commercial workstations'],
 ['motherboards','Motherboards','Mainboards & Platinen','主機板與電路板','Server · PC boards'],
 ['networking','Networking','Netzwerktechnik','網路設備','Routers · Switches'],
 ['components','Other Components','Weitere IT-Komponenten','其他 IT 零組件','PSUs · Computer electronics']
].map(([slug,en,de,zh,detail])=>({slug,name:{en,de,zh},detail,enabled:true}));
const initial={version:1,categories,products:[],inquiries:[],
 settings:{email:'info@morventic.de',whatsapp:'',social:{linkedin:'',facebook:'',instagram:'',tiktok:'',youtube:''},copy:{de:{},en:{},zh:{}},heroNote:{
   de:'Ihr B2B-Partner für den An- und Verkauf gebrauchter, funktionsfähiger IT-Hardware in Deutschland und Europa.',
   en:'Your B2B partner for buying and selling used, functional IT hardware across Germany and Europe.',
   zh:'您的德國與歐洲企業級二手 IT 硬體買賣合作夥伴。'}},
 admin:null};
function atomicSave(data){const tmp=dbPath+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data,null,2),{mode:0o600});fs.renameSync(tmp,dbPath)}
let store;
try{store=JSON.parse(fs.readFileSync(dbPath,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;store=structuredClone(initial);atomicSave(store)}
store.settings.social??={linkedin:'',facebook:'',instagram:'',tiktok:'',youtube:''};
store.settings.copy??={de:{},en:{},zh:{}};
const requiredPassword=process.env.ADMIN_PASSWORD||'';
if(!store.admin && requiredPassword.length>=16 && process.env.ADMIN_EMAIL){
 const salt=crypto.randomBytes(16).toString('hex');
 store.admin={email:process.env.ADMIN_EMAIL.toLowerCase().trim(),salt,hash:crypto.scryptSync(requiredPassword,salt,64).toString('hex'),tokenVersion:1};
 atomicSave(store);
 console.log('Initial owner created from .env');
}
if(!store.admin) console.warn('No owner created. Set ADMIN_EMAIL and ADMIN_PASSWORD (16+ characters) in backend/.env, then restart.');
const secret=process.env.TOKEN_SECRET||'';
if(secret.length<32) console.warn('TOKEN_SECRET must have 32+ random characters before production.');
const save=()=>atomicSave(store);
const lim=(n=160)=>v=>typeof v==='string'?v.trim().slice(0,n):'';
const txt=lim(300), short=lim(120);
const allowedStates=new Set(['new','contacted','quoted','closed']);
const allowedKinds=new Set(['contact','wholesale','sell']);
const conditions=new Set(['used-functional','used-untested','new','mixed','other']);
const locale=x=>['de','en','zh'].includes(x)?x:'de';
const finiteQty=x=>x===''||x===undefined||x===null?null:Number.isInteger(Number(x))&&Number(x)>0&&Number(x)<100000000?Number(x):null;
function sign(payload){const raw=Buffer.from(JSON.stringify(payload)).toString('base64url');const mac=crypto.createHmac('sha256',secret).update(raw).digest('base64url');return `${raw}.${mac}`}
function verify(token){try{const [raw,mac]=String(token).split('.');if(!raw||!mac||secret.length<32)return null;const expected=crypto.createHmac('sha256',secret).update(raw).digest();const supplied=Buffer.from(mac,'base64url');if(expected.length!==supplied.length||!crypto.timingSafeEqual(expected,supplied))return null;const p=JSON.parse(Buffer.from(raw,'base64url'));if(p.exp<Date.now()||p.ver!==store.admin?.tokenVersion)return null;return p}catch{return null}}
function auth(req,res,next){if(!store.admin)return res.status(503).json({error:'admin-not-configured'});const p=verify((req.headers.authorization||'').replace(/^Bearer\s+/i,''));if(!p)return res.status(401).json({error:'unauthorized'});req.owner=p;next()}
const authLimiter=rateLimit({windowMs:15*60*1000,limit:10,standardHeaders:'draft-7',legacyHeaders:false});
const formLimiter=rateLimit({windowMs:15*60*1000,limit:8,standardHeaders:'draft-7',legacyHeaders:false});
function publicData(){return {categories:store.categories.filter(c=>c.enabled),products:store.products.filter(p=>p.active),settings:store.settings}}
app.get('/api/health',(_,res)=>res.json({ok:true,service:'morventic-api'}));
app.get('/api/public',(_,res)=>res.json(publicData()));
app.post('/api/admin/login',authLimiter,(req,res)=>{
 const email=short(req.body?.email).toLowerCase();const pwd=req.body?.password;
 if(!store.admin||!pwd||typeof pwd!=='string'||pwd.length>300){return res.status(401).json({error:'invalid-credentials'})}
 const candidate=crypto.scryptSync(pwd,store.admin.salt,64);
 const matches=crypto.timingSafeEqual(candidate,Buffer.from(store.admin.hash,'hex'));
 if(!matches||email!==store.admin.email)return res.status(401).json({error:'invalid-credentials'});
 if(secret.length<32)return res.status(503).json({error:'token-secret-not-configured'});
 res.json({token:sign({email,ver:store.admin.tokenVersion,exp:Date.now()+12*60*60*1000}),email});
});
app.get('/api/admin/dashboard',auth,(req,res)=>res.json({inquiries:store.inquiries.map(({id,createdAt,kind,company,email,category,status,quantity,condition,files,message})=>({id,createdAt,kind,company,email,category,status,quantity,condition,files,message})),products:store.products,categories:store.categories,settings:store.settings}));
app.patch('/api/admin/inquiries/:id',auth,(req,res)=>{
 const item=store.inquiries.find(x=>x.id===req.params.id);
 if(!item)return res.sendStatus(404);
 if(!allowedStates.has(req.body.status))return res.status(400).json({error:'invalid-status'});
 item.status=req.body.status;save();res.json({ok:true});
});
app.delete('/api/admin/inquiries/:id',auth,(req,res)=>{
 const i=store.inquiries.findIndex(x=>x.id===req.params.id);
 if(i<0)return res.sendStatus(404);
 const [removed]=store.inquiries.splice(i,1);
 for(const f of removed.files||[])try{fs.unlinkSync(path.join(uploadDir,f.id))}catch{}
 save();res.json({ok:true});
});
app.get('/api/admin/inquiries/:id/attachments/:fileid',auth,(req,res)=>{
 const item=store.inquiries.find(x=>x.id===req.params.id);
 const f=item?.files.find(x=>x.id===req.params.fileid);
 if(!f)return res.sendStatus(404);
 res.setHeader('X-Content-Type-Options','nosniff');
 res.download(path.join(uploadDir,f.id),f.name);
});
app.put('/api/admin/settings',auth,(req,res)=>{
 const body=req.body||{};
 const social={};for(const k of ['linkedin','facebook','instagram','tiktok','youtube']){const u=lim(300)(body.social?.[k]);social[k]=/^https:\/\/[^\s]+$/i.test(u)?u:''}
 const copy={};for(const l of ['de','en','zh']){copy[l]={};for(const k of ['intro','about','wholesale','sell','contact'])copy[l][k]=lim(1000)(body.copy?.[l]?.[k])}
 store.settings={email:short(body.email)||store.settings.email,whatsapp:short(body.whatsapp).replace(/[^+0-9]/g,''),social,copy,heroNote:{de:txt(body.heroNote?.de),en:txt(body.heroNote?.en),zh:txt(body.heroNote?.zh)}};
 save();res.json({ok:true,settings:store.settings});
});
app.put('/api/admin/categories/:slug',auth,(req,res)=>{
 const category=store.categories.find(x=>x.slug===req.params.slug);
 if(!category)return res.sendStatus(404);
 category.name={de:short(req.body?.name?.de)||category.name.de,en:short(req.body?.name?.en)||category.name.en,zh:short(req.body?.name?.zh)||category.name.zh};
 category.detail=short(req.body?.detail);category.enabled=req.body?.enabled!==false;
 save();res.json(category);
});
app.post('/api/admin/products',auth,(req,res)=>{
 const b=req.body||{}; if(!slugs.includes(b.category))return res.status(400).json({error:'invalid-category'});
 if(!short(b.manufacturer)||!short(b.model)||!conditions.has(b.condition))return res.status(400).json({error:'manufacturer-model-condition-required'});
 const p={id:crypto.randomUUID(),category:b.category,manufacturer:short(b.manufacturer),model:short(b.model),condition:b.condition,quantity:finiteQty(b.quantity),description:{de:txt(b.description?.de),en:txt(b.description?.en),zh:txt(b.description?.zh)},active:!!b.active,createdAt:new Date().toISOString()};
 store.products.unshift(p);save();res.status(201).json(p);
});
app.put('/api/admin/products/:id',auth,(req,res)=>{
 const p=store.products.find(x=>x.id===req.params.id);if(!p)return res.sendStatus(404);
 const b=req.body||{};if(!slugs.includes(b.category)||!short(b.manufacturer)||!short(b.model)||!conditions.has(b.condition))return res.status(400).json({error:'invalid-product'});
 Object.assign(p,{category:b.category,manufacturer:short(b.manufacturer),model:short(b.model),condition:b.condition,quantity:finiteQty(b.quantity),description:{de:txt(b.description?.de),en:txt(b.description?.en),zh:txt(b.description?.zh)},active:!!b.active});
 save();res.json(p);
});
app.delete('/api/admin/products/:id',auth,(req,res)=>{
 const i=store.products.findIndex(x=>x.id===req.params.id);if(i<0)return res.sendStatus(404);
 store.products.splice(i,1);save();res.json({ok:true});
});
app.post('/api/admin/password',auth,(req,res)=>{
 const np=req.body?.newPassword;if(typeof np!=='string'||np.length<16||np.length>300)return res.status(400).json({error:'password-must-be-16-characters'});
 const salt=crypto.randomBytes(16).toString('hex');store.admin.salt=salt;store.admin.hash=crypto.scryptSync(np,salt,64).toString('hex');store.admin.tokenVersion++;save();res.json({ok:true});
});

const allowExt=new Set(['.jpg','.jpeg','.png','.webp','.pdf','.csv','.xls','.xlsx']);
const allowMime=new Set(['image/jpeg','image/png','image/webp','application/pdf','text/csv','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/octet-stream','text/plain']);
const storage=multer.diskStorage({destination:uploadDir,filename:(_req,_file,cb)=>cb(null,crypto.randomUUID())});
const upload=multer({storage,limits:{fileSize:8*1024*1024,files:5,fields:18,fieldSize:3000},fileFilter:(_req,file,cb)=>{
 const ext=path.extname(file.originalname).toLowerCase();if(!allowExt.has(ext)||!allowMime.has(file.mimetype))return cb(new Error('file-type-not-allowed'));cb(null,true);
}}).array('files',5);
async function sendNotice(item){
 if(!process.env.SMTP_HOST||!process.env.NOTIFY_EMAIL)return;
 const port=Number(process.env.SMTP_PORT||587);
 const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port,secure:process.env.SMTP_SECURE==='true',auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD}:undefined});
 const body=[`New Morventic ${item.kind} inquiry`, `Company: ${item.company}`,`Name: ${item.name}`,`Email: ${item.email}`,`Category: ${item.category}`,`Quantity: ${item.quantity||''}`,`Condition: ${item.condition||''}`,`Message: ${item.message}`,`Files: ${item.files.map(x=>x.name).join(', ')}`,`Owner dashboard: ${process.env.BASE_URL||'https://morventic.de'}/admin`].join('\n');
 await transport.sendMail({from:process.env.FROM_EMAIL||process.env.NOTIFY_EMAIL,to:process.env.NOTIFY_EMAIL,replyTo:item.email,subject:`Morventic B2B inquiry: ${item.company}`,text:body});
}
app.post('/api/inquiries',formLimiter,(req,res)=>upload(req,res,async error=>{
 const fileRows=()=>req.files||[];
 const remove=()=>fileRows().forEach(f=>{try{fs.unlinkSync(f.path)}catch{}});
 if(error){remove();return res.status(400).json({error:error.code||'upload-error'})}
 const b=req.body||{},kind=short(b.kind),email=short(b.email),company=short(b.company),name=short(b.name),message=txt(b.message),category=short(b.category);
 if(!allowedKinds.has(kind)||!company||!name||!/^\S+@\S+\.\S+$/.test(email)||message.length<10||b.privacyConsent!=='true'||txt(b.website)){
  remove();return res.status(400).json({error:'check-required-fields'});
 }
 const qty=finiteQty(b.quantity);
 if(b.quantity&&qty===null){remove();return res.status(400).json({error:'invalid-quantity'})}
 if(kind!=='contact'&&!slugs.includes(category)){remove();return res.status(400).json({error:'invalid-category'})}
 // Small magic byte check for image and PDF uploads; spreadsheets/csv are stored as inert attachments.
 for(const f of fileRows()){
  const h=fs.readFileSync(f.path).subarray(0,12),ext=path.extname(f.originalname).toLowerCase();
  const valid=ext==='.jpg'||ext==='.jpeg'?h[0]===255&&h[1]===216:
    ext==='.png'?h.subarray(0,4).equals(Buffer.from([137,80,78,71])):
    ext==='.webp'?h.subarray(0,4).toString()==='RIFF'&&h.subarray(8,12).toString()==='WEBP':
    ext==='.pdf'?h.subarray(0,4).toString()==='%PDF':true;
  if(!valid){remove();return res.status(400).json({error:'invalid-file-content'})}
 }
 const item={id:crypto.randomUUID(),createdAt:new Date().toISOString(),kind,lang:locale(b.lang),company,name,email,phone:short(b.phone),category:slugs.includes(category)?category:'',quantity:qty,condition:conditions.has(b.condition)?b.condition:'',message,consentAt:new Date().toISOString(),status:'new',files:fileRows().map(f=>({id:f.filename,name:path.basename(f.originalname).slice(0,120),size:f.size}))};
 store.inquiries.unshift(item);save();
 sendNotice(item).catch(e=>console.error('SMTP notification failed; inquiry saved:',e.message));
 res.status(201).json({ok:true,reference:item.id.slice(0,8).toUpperCase()});
}));

const frontDist=path.resolve(root,'../frontend/dist');
if(fs.existsSync(path.join(frontDist,'index.html'))){
 app.use(express.static(frontDist,{maxAge:'1d',index:false}));
 app.get('*',(req,res,next)=>req.path.startsWith('/api/')?next():res.sendFile(path.join(frontDist,'index.html')));
}else{
 app.get('/',(_req,res)=>res.json({service:'Morventic API',hint:'Run npm run build in frontend for the website. During development run the Vite dev server on port 5173.'}));
}
app.use((err,_req,res,_next)=>{console.error('API error',err);res.status(500).json({error:'server-error'})});
const port=Number(process.env.PORT||4000);
app.listen(port,()=>console.log(`Morventic API listening at http://localhost:${port}`));
