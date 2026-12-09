"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Clock3, Search, TrendingUp } from "lucide-react";
import MarketTicker from "../components/MarketTicker";
import { WORLD_COUNTRIES } from "../lib/countries";

type Article = { title:string; url:string; domain:string; publishedAt:string; image:string|null; summary:string; category:string; provider:string; region?:string; country?:string };
const categories=["All","World Finance","Economy","Banking","Markets","Business","Crypto","Forex","Commodities","Real Estate","Fintech"];
const regions=["All Regions","Global","Asia","Africa","Europe","North America","South America","Oceania","Antarctica"];
const countries=["All Countries",...WORLD_COUNTRIES.map(country=>country.name)];
function formatDate(value:string){if(!value)return "Recently";const d=new Date(value);return Number.isNaN(d.getTime())?value:d.toLocaleString("en",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"})+" UTC";}
function categoryImage(category:string){
 const images:Record<string,string>={Markets:"https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80",Economy:"https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1000&q=80",Business:"https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80",Crypto:"https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1000&q=80",Banking:"https://images.unsplash.com/photo-1444653614773-995cb1ef9efa?auto=format&fit=crop&w=1000&q=80"};
 return images[category]||images.Markets;
}
function articleHref(a:Article){
 const slug=a.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"").slice(0,90)||"financial-story";
 const q=new URLSearchParams({title:a.title,source:a.domain,url:a.url,publishedAt:a.publishedAt,category:a.category,summary:a.summary||"",image:a.image||""});
 return "/article/"+encodeURIComponent(slug)+"?"+q.toString();
}
export default function Home(){
 const [articles,setArticles]=useState<Article[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[category,setCategory]=useState("All"),[region,setRegion]=useState("All Regions"),[country,setCountry]=useState("All Countries"),[query,setQuery]=useState(""),[visibleCount,setVisibleCount]=useState(100),[searchArticles,setSearchArticles]=useState<Article[]>([]),[searchLoading,setSearchLoading]=useState(false),[searchError,setSearchError]=useState("");
 useEffect(()=>{let active=true;const load=async()=>{try{const res=await fetch("/api/news",{cache:"no-store"});const data=await res.json();if(!res.ok)throw new Error(data.error||"Financial news is temporarily unavailable.");if(active){setArticles(Array.isArray(data.articles)?data.articles:[]);setError("");}}catch(e){if(active)setError(e instanceof Error?e.message:"News feed unavailable.");}finally{if(active)setLoading(false);}};load();const timer=setInterval(load,10*60*1000);return()=>{active=false;clearInterval(timer);};},[]);
 useEffect(()=>{
  const term=query.trim();
  setSearchArticles([]);
  setSearchError("");
  if(term.length<2){setSearchLoading(false);return;}
  const controller=new AbortController();
  const timer=window.setTimeout(async()=>{
   setSearchLoading(true);
   try{
    const params=new URLSearchParams({page:"1",limit:"50",q:term,category:"All"});
    const response=await fetch("/api/archive?"+params.toString(),{cache:"no-store",signal:controller.signal});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Archive search is temporarily unavailable.");
    if(!controller.signal.aborted)setSearchArticles(Array.isArray(data.articles)?data.articles:[]);
   }catch(error){
    if(!controller.signal.aborted)setSearchError(error instanceof Error?error.message:"Archive search is temporarily unavailable.");
   }finally{
    if(!controller.signal.aborted)setSearchLoading(false);
   }
  },300);
  return ()=>{window.clearTimeout(timer);controller.abort();};
 },[query]);
 const localSearchArticles=useMemo(()=>{const term=query.trim().toLowerCase().replace(/s$/, "");return term.length<2?articles:articles.filter(a=>(a.title+" "+a.category+" "+a.summary+" "+(a.region||"")+" "+(a.country||"")).toLowerCase().includes(term));},[articles,query]);
 const activeArticles=query.trim().length>=2?(searchArticles.length?searchArticles:localSearchArticles):articles;
 const filtered=useMemo(()=>activeArticles.filter(a=>(category==="All"||a.category===category)&&(region==="All Regions"||a.region===region)&&(country==="All Countries"||a.country===country)),[activeArticles,category,region,country]);
 useEffect(()=>{setVisibleCount(100);},[category,region,country,query]);
 const featured=filtered[0];
 return <>
  <div className="topline"><div className="container topline-inner"><span>GLOBAL FINANCE • BUSINESS • ECONOMY</span><span>Finance World • Independent financial coverage</span></div></div>
  <header className="masthead"><div className="container masthead-inner"><a className="brand-logo" href="/" aria-label="Finance World home"><img src="/finance-world-logo.svg" alt="Finance World" width="226" height="48" /></a><nav className="nav"><a href="#latest">Latest</a><a href="/archive">Archive</a><a href="#latest">Markets</a><a href="#latest">Business</a><a href="#latest">Economy</a><a href="#latest">Crypto</a></nav><div className="actions"><label className="search"><Search size={14}/><input aria-label="Search stories" placeholder="Search companies, markets, topics..." value={query} onChange={e=>setQuery(e.target.value)} style={{border:0,outline:0,width:105}}/></label><a className="subscribe" href="#about">About <ArrowUpRight size={13}/></a></div></div></header>
  <div className="marketbar"><div className="container market-inner"><span className="market-label"><TrendingUp size={14}/> Financial desk</span><span className="market-item"><b>GLOBAL</b><span>Markets & economy</span></span><span className="market-item"><b>UPDATED</b><span>Every 10 minutes</span></span><span className="market-item"><b>REPORTING</b><span>Source-attributed</span></span></div></div>
  <main className="container page">
   <MarketTicker />
   <div className="eyebrow">Clarity in a changing financial world</div>
   <section className="hero"><article className="hero-main" style={featured?.image&&(featured.image.startsWith("https://")||featured.image.startsWith("http://"))?{backgroundImage:'linear-gradient(90deg,rgba(8,17,32,.94),rgba(8,17,32,.35)),url('+JSON.stringify(featured.image)+')',backgroundSize:"cover",backgroundPosition:"center"}:undefined}><span className="pill">{featured ? "Today's " + featured.category + " focus" : "Global finance briefing"}</span><h1>{featured?.title || "Understand the markets. See the bigger picture."}</h1><p>{featured?.summary ? featured.summary.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().slice(0,220) : featured ? "The latest " + featured.category.toLowerCase() + " story from " + featured.domain + ". Follow the source and explore the wider market context." : "Financial news, market developments and clear explanations — brought together in one place."}</p><div className="meta"><span>{featured?.domain || "FINANCE WORLD"}</span><span>•</span><span><Clock3 size={12}/> {featured ? formatDate(featured.publishedAt) : "Latest coverage"}</span></div>{featured&&<a href={articleHref(featured)} aria-label="Read today's featured financial story" style={{marginTop:18,color:"white",fontSize:12,fontWeight:800,textDecoration:"underline",textUnderlineOffset:4}}>Read the developing story <ArrowUpRight size={13}/></a>}</article><div className="hero-side">{articles.filter(a=>a.url!==featured?.url).filter((a,i,arr)=>arr.findIndex(x=>x.category===a.category)===i).slice(0,2).map((a)=><article className="side-story" key={a.url}><div><span className="pill">{a.category}</span><h2><a href={articleHref(a)}>{a.title}</a></h2></div><div className="meta">{a.domain} • {formatDate(a.publishedAt)}</div></article>)}{articles.length===0&&<><article className="side-story"><div><span className="pill">Markets</span><h2>Track the stories moving global markets</h2></div><div className="meta">STOCKS • BONDS • CURRENCIES</div></article><article className="side-story"><div><span className="pill">Economy</span><h2>Understand rates, inflation and business</h2></div><div className="meta">ECONOMY • BANKING • BUSINESS</div></article></>}</div></section>
   <section id="latest" style={{marginTop:42,marginBottom:38}}>
    <div className="section-head"><div><div className="eyebrow">Fresh financial coverage</div><h2>Latest financial news</h2><p>Open a story to read its Finance World article page, with available reporting details and source notes.</p></div><span className="pill">Live news feed</span></div>
    <div className="filters">{categories.map(c=><button key={c} className={category===c?"filter active":"filter"} onClick={()=>setCategory(c)}>{c}</button>)}</div>
    <div className="filters" aria-label="Filter news by continent">{regions.map(r=><button key={r} className={region===r?"filter active":"filter"} onClick={()=>{setRegion(r);setCountry("All Countries");}}>{r}</button>)}</div>
    <div className="filters" aria-label="Filter news by country"><label className="filter" style={{display:"inline-flex",alignItems:"center",gap:8}}>Country <select aria-label="Select country" value={country} onChange={e=>setCountry(e.target.value)} style={{border:0,background:"transparent",fontWeight:700,color:"inherit",outline:0,maxWidth:190}}>{countries.map(name=><option key={name} value={name}>{name}</option>)}</select></label></div>
    {(loading&&query.trim().length<2)||(query.trim().length>=2&&searchLoading&&filtered.length===0)?<p className="meta">Searching global financial news…</p>:searchError&&filtered.length===0?<p className="meta">{searchError}</p>:loading?<p className="meta">Loading current financial news…</p>:error&&query.trim().length<2?<p className="meta">{error}</p>:filtered.length?<><div className="news-grid">{filtered.slice(0,visibleCount).map((a,i)=><article className="news-card" key={a.url}><a className={"news-image "+["market","economy","business","crypto"][i%4]} href={articleHref(a)} aria-label={"Read "+a.title}><img src={a.image||categoryImage(a.category)} alt="" loading={i<4?"eager":"lazy"} onError={e=>{const img=e.currentTarget;if(img.dataset.fallback==="1"){img.style.display="none";return;}img.dataset.fallback="1";img.src=categoryImage(a.category);}}/><span>{a.category||"FINANCIAL NEWS"}{!a.image?" • ILLUSTRATIVE":""}</span></a><div className="news-copy"><span className="pill">{a.category||"FINANCE"}</span><h3><a href={articleHref(a)}>{a.title}</a></h3>{a.summary?<p>{a.summary.replace(/<[^>]*>/g," ").slice(0,190)}{a.summary.length>190?"…":""}</p>:<p>Finance World is tracking this developing story from {a.region||"Global"} coverage. Open for available details, context and source information.</p>}<div className="meta"><span>{a.domain}</span><span>•</span><span>{formatDate(a.publishedAt)}</span></div></div></article>)}</div>{filtered.length>visibleCount?<div style={{display:"flex",justifyContent:"center",marginTop:28}}><button className="filter active" onClick={()=>setVisibleCount(n=>Math.min(n+40,filtered.length))}>Load more headlines ({filtered.length-visibleCount} remaining)</button></div>:<p className="meta" style={{textAlign:"center",marginTop:24}}>Showing all {filtered.length} available headlines</p>}</>:<p className="meta">No current headlines matched. Please refresh later.</p>}
    <p className="meta" style={{marginTop:14}}>News metadata and excerpts are attributed to their sources. Finance World article pages provide editorial context; publisher rights remain with their owners.</p>
   </section>
   <section id="about" className="sidebar-card"><h3>About Finance World</h3><p>Finance World is an independent financial news and explainer website covering markets, business, banking, the economy and digital assets. We attribute external reporting and distinguish sourced facts from our own analysis.</p></section>
  </main>
  <footer className="footer"><div className="container footer-inner"><div><a className="brand-logo footer-logo" href="/" aria-label="Finance World home"><img src="/finance-world-logo.svg" alt="Finance World" width="226" height="48" /></a><p>Your World. Your Markets. Your Money.</p><nav aria-label="Footer links" style={{display:"flex",flexWrap:"wrap",gap:16,fontSize:12,marginTop:14}}><a href="/about">About Us</a><a href="/contact">Contact Us</a><a href="/privacy">Privacy Policy</a><a href="/terms">Terms &amp; Conditions</a><a href="/editorial-policy">Editorial Policy</a><a href="/archive">News Archive</a></nav></div><p>© 2026 Finance World. For information and education, not investment advice.</p></div></footer>
 </>
}
