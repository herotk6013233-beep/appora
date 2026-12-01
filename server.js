const express=require('express'), multer=require('multer'), fs=require('fs'), path=require('path');
const app=express(),PORT=process.env.PORT||3000,DATA=path.join(__dirname,'apps.json'),UP=path.join(__dirname,'uploads');
if(!fs.existsSync(UP))fs.mkdirSync(UP);if(!fs.existsSync(DATA))fs.writeFileSync(DATA,'[]');
app.use(express.json({limit:'1mb'}));app.use(express.static(__dirname));app.get('/healthz',(req,res)=>res.json({ok:true,service:'Appora'}));
const key=process.env.APPORA_ADMIN_KEY;if(!key&&process.env.NODE_ENV==='production')console.warn('WARNING: APPORA_ADMIN_KEY not set; admin uploads disabled.');
const storage=multer.diskStorage({destination:(req,file,cb)=>cb(null,UP),filename:(req,file,cb)=>cb(null,Date.now()+'-'+Math.random().toString(36).slice(2)+'-'+file.originalname.replace(/[^a-zA-Z0-9._-]/g,'_'))});
const upload=multer({storage,limits:{fileSize:300*1024*1024,files:2}});
const read=()=>JSON.parse(fs.readFileSync(DATA,'utf8')),write=x=>fs.writeFileSync(DATA,JSON.stringify(x,null,2));
function auth(req,res,next){if(!key||req.headers['x-admin-key']!==key)return res.status(401).json({error:'Admin key incorrect or not configured'});next()}
app.get('/api/apps',(req,res)=>res.json(read()));
app.post('/api/apps',auth,upload.fields([{name:'apk',maxCount:1},{name:'icon',maxCount:1}]),(req,res)=>{
const{name,category,description,version}=req.body;if(!name||!category||!description)return res.status(400).json({error:'Name, category and description required'});
const apk=req.files?.apk?.[0];if(apk&&!apk.originalname.toLowerCase().endsWith('.apk'))return res.status(400).json({error:'APK filename required'});
const item={id:Date.now().toString(),name:name.slice(0,100),category:category.slice(0,40),description:description.slice(0,2000),version:(version||'1.0').slice(0,30),icon:req.files?.icon?.[0]?'/uploads/'+req.files.icon[0].filename:'',apk:apk?'/uploads/'+apk.filename:'',downloads:0,createdAt:new Date().toISOString()};
let apps=read();apps.unshift(item);write(apps);res.json(item)});
app.post('/api/apps/:id/download',(req,res)=>{let apps=read(),a=apps.find(x=>x.id===req.params.id);if(!a||!a.apk)return res.status(404).json({error:'APK not found'});a.downloads=(a.downloads||0)+1;write(apps);res.redirect(a.apk)});
app.delete('/api/apps/:id',auth,(req,res)=>{let apps=read(),a=apps.find(x=>x.id===req.params.id);if(!a)return res.sendStatus(404);for(const f of [a.apk,a.icon])if(f){let p=path.join(__dirname,f);if(fs.existsSync(p))fs.unlinkSync(p)}write(apps.filter(x=>x.id!==req.params.id));res.json({ok:true})});
app.use('/uploads',express.static(UP));app.listen(PORT,()=>console.log('Appora on port '+PORT));
