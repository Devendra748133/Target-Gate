// Target GATE 2028 - simple Express + MongoDB backend
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const EXAMS = ["CSIR-UGC NET Physics", "GATE Physics", "JEST Physics", "TIFR Physics", "BARC"];
const BADGES = {
  streak: [3,7,30,60,100,150,200,300,365],
  questions: [10,30,70,300,600,1000,1500,2000,3000,3650]
};

// A deliberately flexible catalogue: the supplied topic lists are included;
// subjects without a supplied topic list use "General / mixed" and "Other".
const CATALOGUE = {
  "CSIR-UGC NET Physics": {
    "Atomic and Molecular Physics":["Atomic models","Molecular physics","Spectra","Other"],
    "Classical Mechanics":["Basic Mechanics","Canonical Transformations","Central Forces","Lagrangian and Hamiltonian Mechanics","Oscillations","Phase Space Diagrams","Poisson Brackets","Pseudo Forces","Rotational Motion","Special Theory of Relativity","Other"],
    "Electromagnetism":["Electrostatics","Electrodynamics","Electromagnetic Waves","Magnetostatics","Multipole Expansion","Plasma Physics","Radiation","Waveguides","Other"],
    "Electronics":["Analog electronics","Digital electronics","Other"],
    "General Aptitude":["Reasoning","Numerical ability","Other"],
    "Mathematical Physics":["Complex Analysis","Dirac Delta Function","Fourier Series","Fourier Transform","Green Functions","Group Theory","Integral Equations","Laplace Transform","Matrices and Linear Algebra","Numerical Methods","Ordinary Differential Equations","Partial Differential Equations","Probability","Special Functions","Tensors","Vector Calculus","Other"],
    "Nuclear and Particle Physics":["Nuclear physics","Particle physics","Other"],
    "Optics":["Geometrical optics","Interference","Diffraction","Other"],
    "Quantum Mechanics":["Basic Quantum Mechanics","Dirac Delta Potential","Klein-Gordon and Dirac Equations","Angular Momentum","Perturbation Theory","Potential Well","Harmonic Oscillator","Scattering Theory","WKB Approximation","Other"],
    "Solid State Physics":["Crystal structure","Band theory","Semiconductors","Other"],
    "Statistical Mechanics":["Ensembles","Distribution functions","Other"],
    "Thermodynamics":["Laws of thermodynamics","Thermodynamic potentials","Other"]
  },
  "GATE Physics": {
    "Atomic and Molecular Physics":["Atomic Models","ESR/EPR/NMR","Lasers","Molecular Physics","Vector Model","X-ray Spectra","Other"],
    "Classical Mechanics":["Basic Mechanics","Canonical Transformations and Poisson Brackets","Central Forces","Coriolis Force","Lagrangian and Hamiltonian Mechanics","Phase Diagrams","Pseudo Forces","Rotational Motion","Small Oscillations","Special Theory of Relativity","Other"],
    "Electromagnetism":["Electric Field in Matter","Electrodynamics","Electrostatics","Electromagnetic Waves","Image Problems","Magnetism","Plasma Physics","Radiation","Relativistic Electromagnetism","Other"],
    "Electronics":["Analog electronics","Digital electronics","Semiconductor devices","Other"],
    "General Aptitude":["Reasoning","Numerical ability","Other"],
    "Mathematical Physics":["Linear algebra","Vector calculus","Differential equations","Complex analysis","Other"],
    "Nuclear and Particle Physics":["Nuclear physics","Particle physics","Other"],
    "Optics":["Geometrical optics","Interference","Diffraction","Other"],
    "Quantum Mechanics":["Basic Quantum Mechanics","Angular Momentum","Hydrogen Atom","Perturbation Theory","Potential Well","Harmonic Oscillator","Scattering Theory","Variational Principle","Other"],
    "Solid State Physics":["Crystal structure","Lattice vibrations","Band theory","Other"],
    "Statistical Mechanics":["Ensembles","Distribution functions","Other"],
    "Thermodynamics":["Laws of thermodynamics","Thermodynamic potentials","Other"]
  },
  "JEST Physics": {
    "Atomic Physics":["Atomic structure","Spectra","Other"],
    "Classical Mechanics":["Basic Mechanics","Bulk Matter","Canonical Transformations and Poisson Brackets","Central Forces and Gravitation","Lagrangian and Hamiltonian Mechanics","Phase Space","Pseudo Forces","Relativity","Rotational Motion","Other"],
    "Electromagnetism":["Electric Field in Matter","Electrodynamics","Electrostatics","Electromagnetic Waves","Image Problems","Magnetostatics","Multipole Expansion","Potential Formulation","Radiation","Relativistic Electromagnetism","Other"],
    "Electronics":["Analog electronics","Digital electronics","Other"],
    "Mathematical Physics":["Linear algebra","Vector calculus","Differential equations","Complex analysis","Other"],
    "Nuclear Physics":["Nuclear physics","Other"],
    "Quantum Mechanics":["Basic Quantum Mechanics","Angular Momentum","Hydrogen Atom","Perturbation Theory","Potential Well","Harmonic Oscillator","Scattering Theory","Other"],
    "Solid State Physics":["Crystal structure","Band theory","Other"],
    "Statistical Mechanics":["Ensembles","Distribution functions","Other"],
    "Thermodynamics":["Laws of thermodynamics","Thermodynamic potentials","Other"],
    "Waves, Oscillations and Optics":["Waves","Oscillations","Optics","Other"]
  },
  "TIFR Physics": {
    "Atomic and Molecular Physics":["Bohr Model","Effects in Atomic Physics","Molecular Physics","Other"],
    "Classical Mechanics":["Basic Mechanics","Bulk Matter","Canonical Transformations and Poisson Brackets","Central Forces, Gravitation and Universe","Lagrangian and Hamiltonian Mechanics","Oscillations","Pseudo Forces","Rotational Motion","Special Theory of Relativity","Other"],
    "Electromagnetism":["Electric Field in Matter","Electrodynamics","Electrostatics","Electromagnetic Waves","Image Problems","Magnetostatics","Multipole Expansion","Radiation","Waveguides","Other"],
    "Electronics":["Analog electronics","Digital electronics","Other"],
    "Experimental Physics":["Measurement","Error analysis","Instrumentation","Other"],
    "Geometry":["Geometry","Other"],
    "Mathematical Physics":["Linear algebra","Vector calculus","Differential equations","Complex analysis","Other"],
    "Modern Physics":["Modern physics","Other"],
    "Nuclear and Particle Physics":["Nuclear physics","Particle physics","Other"],
    "Optics":["Geometrical optics","Interference","Diffraction","Other"],
    "Quantum Mechanics":["Basic Quantum Mechanics","Angular Momentum","Hydrogen Atom","Perturbation Theory","Potential Well","Harmonic Oscillator","Other"],
    "Solid State Physics":["Crystal structure","Band theory","Other"],
    "Statistical Mechanics":["Ensembles","Distribution functions","Other"],
    "Thermodynamics":["Laws of thermodynamics","Thermodynamic potentials","Other"]
  },
  "BARC": {
    "General Physics":["Classical Mechanics","Mathematical Physics","Electromagnetism","Quantum Mechanics","Atomic and Molecular Physics","Nuclear and Particle Physics","Electronics","Optics","Solid State Physics","Statistical Mechanics","Thermodynamics","General / mixed","Other"]
  }
};

const userSchema = new mongoose.Schema({
  username: {type:String, unique:true, required:true, trim:true},
  passwordHash: {type:String, required:true},
  exams: [String],
  createdAt: {type:Date, default:Date.now}
});
const logSchema = new mongoose.Schema({
  userId: {type:mongoose.Schema.Types.ObjectId, ref:"User", required:true},
  date: {type:String, required:true}, // YYYY-MM-DD, local calendar date
  count: {type:Number, min:1, required:true},
  exam: String, subject: String, topic: String,
  createdAt: {type:Date, default:Date.now}
});
const feedbackSchema = new mongoose.Schema({username:String, message:String, createdAt:{type:Date,default:Date.now}});
const contentSchema = new mongoose.Schema({key:{type:String,unique:true}, value:String});
const User = mongoose.model("User", userSchema);
const Log = mongoose.model("Log", logSchema);
const Feedback = mongoose.model("Feedback", feedbackSchema);
const Content = mongoose.model("Content", contentSchema);

function tokenFor(payload) { return jwt.sign(payload, process.env.JWT_SECRET || "dev_only_change_me", {expiresIn:"14d"}); }
function auth(req,res,next) {
  try {
    const token = (req.headers.authorization || "").replace("Bearer ","");
    req.user = jwt.verify(token, process.env.JWT_SECRET || "dev_only_change_me");
    next();
  } catch { res.status(401).json({error:"Please log in again."}); }
}
function adminOnly(req,res,next) { if (!req.user.admin) return res.status(403).json({error:"Admin access required."}); next(); }
function dateKey(d) { return d.toISOString().slice(0,10); }
function dayCount(logs) { return logs.reduce((sum,x)=>sum+x.count,0); }
function streakCount(logs) {
  const totals = {};
  logs.forEach(x=>totals[x.date]=(totals[x.date]||0)+x.count);
  let streak=0, d=new Date(); d.setHours(0,0,0,0);
  // Streak counts consecutive dates with at least 10 questions, allowing today to be unfinished.
  if ((totals[dateKey(d)]||0)<10) d.setDate(d.getDate()-1);
  while ((totals[dateKey(d)]||0)>=10) { streak++; d.setDate(d.getDate()-1); }
  return streak;
}
function earnedBadges(logs) {
  const total = dayCount(logs), streak = streakCount(logs);
  return [
    ...BADGES.streak.filter(n=>streak>=n).map(n=>({type:"streak",value:n,label:n===365?"1 year":`${n} day streak`})),
    ...BADGES.questions.filter(n=>total>=n).map(n=>({type:"questions",value:n,label:`${n.toLocaleString()} questions`}))
  ];
}
async function userSummary(user) {
  const logs = await Log.find({userId:user._id}).lean();
  return {username:user.username, exams:user.exams, total:dayCount(logs), streak:streakCount(logs), badges:earnedBadges(logs), logs};
}

app.get("/api/catalogue",(req,res)=>res.json({exams:EXAMS,catalogue:CATALOGUE}));
app.post("/api/register", async (req,res)=>{
  try {
    const username=String(req.body.username||"").trim();
    const password=String(req.body.password||"");
    const exams=Array.isArray(req.body.exams)?req.body.exams.filter(x=>EXAMS.includes(x)):[];
    if(username.length<3 || password.length<6) return res.status(400).json({error:"Username must be at least 3 characters and password at least 6 characters."});
    if(!exams.length) return res.status(400).json({error:"Select at least one target exam."});
    const passwordHash=await bcrypt.hash(password,12);
    const user=await User.create({username,passwordHash,exams});
    res.json({token:tokenFor({id:user._id,username:user.username}),username:user.username});
  } catch(e) { res.status(400).json({error:e.code===11000?"That username is already taken.":"Could not create account."}); }
});
app.post("/api/login", async (req,res)=>{
  const username=String(req.body.username||"").trim();
  const password=String(req.body.password||"");
  const user=await User.findOne({username});
  if(!user || !(await bcrypt.compare(password,user.passwordHash))) return res.status(401).json({error:"Incorrect username or password."});
  res.json({token:tokenFor({id:user._id,username:user.username}),username:user.username});
});
app.post("/api/admin/login",(req,res)=>{
  if(req.body.username!==process.env.ADMIN_USERNAME || req.body.password!==process.env.ADMIN_PASSWORD) return res.status(401).json({error:"Invalid admin credentials."});
  res.json({token:tokenFor({admin:true,username:req.body.username}),username:req.body.username});
});
app.get("/api/me",auth,async(req,res)=>{
  if(req.user.admin) return res.json({username:req.user.username,admin:true});
  const user=await User.findById(req.user.id); if(!user) return res.status(404).json({error:"User not found"});
  res.json(await userSummary(user));
});
app.put("/api/password",auth,async(req,res)=>{
  if(req.user.admin) return res.status(400).json({error:"Change the admin password in your hosting environment variables."});
  const user=await User.findById(req.user.id);
  if(!await bcrypt.compare(String(req.body.currentPassword||""),user.passwordHash)) return res.status(400).json({error:"Current password is incorrect."});
  if(String(req.body.newPassword||"").length<6) return res.status(400).json({error:"New password must contain at least 6 characters."});
  user.passwordHash=await bcrypt.hash(req.body.newPassword,12); await user.save(); res.json({message:"Password updated."});
});
app.post("/api/logs",auth,async(req,res)=>{
  if(req.user.admin) return res.status(403).json({error:"Students only."});
  const count=Number(req.body.count), date=String(req.body.date||"");
  if(!Number.isInteger(count)||count<1||count>1000||!/^\d{4}-\d{2}-\d{2}$/.test(date)) return res.status(400).json({error:"Enter a valid date and question count."});
  const user=await User.findById(req.user.id);
  if(!EXAMS.includes(req.body.exam) || !user.exams.includes(req.body.exam)) return res.status(400).json({error:"Choose one of your registered target exams."});
  await Log.create({userId:user._id,date,count,exam:req.body.exam,subject:String(req.body.subject||"Other"),topic:String(req.body.topic||"Other")});
  res.json(await userSummary(user));
});
app.get("/api/leaderboard",async(req,res)=>{
  const period=req.query.period||"month", now=new Date(), start=new Date(now);
  if(period==="today") start.setHours(0,0,0,0);
  else if(period==="week") { start.setDate(now.getDate()-6); start.setHours(0,0,0,0); }
  else { start.setDate(1); start.setHours(0,0,0,0); }
  const startKey=dateKey(start), today=dateKey(now);
  const logs=await Log.find({date:{$gte:startKey,$lte:today}}).populate("userId","username").lean();
  const rows={};
  logs.forEach(l=>{const id=String(l.userId._id); if(!rows[id]) rows[id]={username:l.userId.username,questions:0,days:{}}; rows[id].questions+=l.count; rows[id].days[l.date]=(rows[id].days[l.date]||0)+l.count;});
  const result=Object.values(rows).map(x=>{let streak=0;const dates=Object.keys(x.days).sort().reverse();for(const d of dates){if(x.days[d]>=10)streak++;else break;}return {...x,streak};}).sort((a,b)=>b.questions-a.questions||b.streak-a.streak).slice(0,period==="month"?10:3);
  res.json(result);
});
app.post("/api/feedback",auth,async(req,res)=>{
  const message=String(req.body.message||"").trim(); if(message.length<3) return res.status(400).json({error:"Please enter a little more detail."});
  await Feedback.create({username:req.user.username,message}); res.json({message:"Thank you. Your feedback has been submitted."});
});
app.get("/api/admin/overview",auth,adminOnly,async(req,res)=>{
  const students=await User.find().select("-passwordHash").lean();
  const logs=await Log.find().populate("userId","username").lean();
  const feedback=await Feedback.find().sort({createdAt:-1}).lean();
  res.json({students:students.map(s=>({...s,id:s._id})),logs,feedback});
});
app.get("/api/stats",async(req,res)=>res.json({students:await User.countDocuments()}));
app.put("/api/admin/content/:key",auth,adminOnly,async(req,res)=>{
  await Content.findOneAndUpdate({key:req.params.key},{key:req.params.key,value:String(req.body.value||"")},{upsert:true,new:true});
  res.json({message:"Content saved."});
});
app.get("/api/content",async(req,res)=>{const items=await Content.find().lean();res.json(Object.fromEntries(items.map(x=>[x.key,x.value])));});

const PORT=process.env.PORT||3000;
mongoose.connect(process.env.MONGODB_URI).then(()=>{
  console.log("MongoDB connected");
  app.listen(PORT,()=>console.log(`Target GATE 2028 running on port ${PORT}`));
}).catch(err=>{console.error("MongoDB connection failed:",err.message);process.exit(1);});
