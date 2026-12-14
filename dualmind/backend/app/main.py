import os, re, html, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from typing import Literal
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from pydantic import BaseModel, Field

load_dotenv()
app = FastAPI(title="SYNVORA API", version="1.1.0")
origins = [x.strip() for x in os.getenv("FRONTEND_ORIGIN", "http://localhost:5173").split(",") if x.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

Role = Literal["researcher", "critic", "builder", "synthesizer"]
ROLE_PROMPTS = {
 "researcher": "You are the Researcher. Explain clearly, distinguish verified facts from assumptions, cite sources when available, and state uncertainty.",
 "critic": "You are the Critical Analyst. Stress-test assumptions, identify limitations and risks constructively.",
 "builder": "You are the Builder. Turn the question into a practical, step-by-step plan with examples.",
 "synthesizer": "You are SYNVORA's expert guide. Give a clear, useful, balanced answer. Never claim independent AI providers were consulted."
}
class RunRequest(BaseModel):
 prompt: str = Field(min_length=3, max_length=12000)
 role: Role = "synthesizer"
class VisualRequest(BaseModel):
 prompt: str = Field(min_length=3, max_length=400)
category_feeds = [
 ("World", "https://feeds.bbci.co.uk/news/world/rss.xml"),
 ("Technology", "https://feeds.bbci.co.uk/news/technology/rss.xml"),
 ("Science", "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml"),
 ("Space", "https://www.nasa.gov/feed/"),
]
@app.get("/health")
def health():
 return {
  "status": "ok",
  "service": "synvora-api",
  "version": app.version,
  "ai_configured": bool(os.getenv("GEMINI_API_KEY")),
  "model": os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
  "features": ["ai", "live-rss-news", "related-open-licensed-visuals"],
 }
@app.post("/api/run")
def run_role(request: RunRequest):
 key=os.getenv("GEMINI_API_KEY")
 if not key: raise HTTPException(503, detail="Gemini is not configured.")
 try:
  client=genai.Client(api_key=key)
  response=client.models.generate_content(model=os.getenv("GEMINI_MODEL","gemini-2.5-flash"),contents=f"{ROLE_PROMPTS[request.role]}\n\nUser request:\n{request.prompt}")
  return {"role":request.role,"text":response.text or "The model returned an empty response.","model":os.getenv("GEMINI_MODEL","gemini-2.5-flash")}
 except Exception:
  raise HTTPException(502,detail="The AI request failed. Please try again shortly.")
@app.get("/api/news")
async def get_news():
 headers={"User-Agent":"SYNVORA/1.1 (educational news reader; contact: hello@synvora.app)"}
 async with httpx.AsyncClient(timeout=10,follow_redirects=True,headers=headers) as client:
  async def read_feed(label,url):
   try:
    res=await client.get(url); res.raise_for_status()
    root=ET.fromstring(res.content); items=[]
    for node in root.findall(".//item")[:10]:
     title=(node.findtext("title") or "").strip()
     link=(node.findtext("link") or "").strip()
     desc=html.unescape(re.sub(r"<[^>]+>", " ", node.findtext("description") or ""))
     desc=" ".join(desc.split())
     pub=(node.findtext("pubDate") or "").strip()
     if title and link.startswith("http"):
      items.append({"title":title,"url":link,"summary":desc[:280],"published":pub,"category":label,"source":url.split("/")[2]})
    if not items:
     ns={"a":"http://www.w3.org/2005/Atom"}
     for node in root.findall(".//a:entry",ns)[:10]:
      title=(node.findtext("a:title",default="",namespaces=ns) or "").strip()
      link_node=node.find("a:link",ns); link=link_node.attrib.get("href","") if link_node is not None else ""
      desc=(node.findtext("a:summary",default="",namespaces=ns) or "").strip()
      pub=(node.findtext("a:updated",default="",namespaces=ns) or "").strip()
      if title and link.startswith("http"): items.append({"title":title,"url":link,"summary":desc[:280],"published":pub,"category":label,"source":url.split("/")[2]})
    return items
   except Exception: return []
  results=await __import__("asyncio").gather(*(read_feed(label,url) for label,url in category_feeds))
 all_items=[item for group in results for item in group]
 all_items.sort(key=lambda x:x.get("published",""),reverse=True)
 return {"items":all_items[:32],"updated_at":datetime.now(timezone.utc).isoformat(),"sources":["BBC News","NASA"],"note":"Headlines are retrieved live from publisher RSS feeds. Open the original source for full reporting."}
@app.post("/api/visual")
async def find_visual(request: VisualRequest):
 # Free public Wikimedia Commons search; no image-generation API or paid image credits are used.
 words=re.findall(r"[A-Za-z0-9]{3,}",request.prompt)
 query=" ".join(words[:7]) or request.prompt[:80]
 params={"action":"query","format":"json","generator":"search","gsrsearch":query,"gsrnamespace":6,"gsrlimit":8,"prop":"imageinfo","iiprop":"url|extmetadata","iiurlwidth":1400}
 headers={"User-Agent":"SYNVORA/1.1 (educational image discovery)"}
 try:
  async with httpx.AsyncClient(timeout=12,follow_redirects=True,headers=headers) as client:
   response=await client.get("https://commons.wikimedia.org/w/api.php",params=params); response.raise_for_status()
   payload=response.json()
  pages=(payload.get("query") or {}).get("pages") or {}
  for page in pages.values():
   info=(page.get("imageinfo") or [{}])[0]
   image_url=info.get("thumburl") or info.get("url")
   if not image_url or not image_url.startswith("https://"): continue
   meta=info.get("extmetadata") or {}
   def meta_value(key):
    value=meta.get(key,{})
    return re.sub(r"<[^>]+>","",html.unescape(value.get("value","")))[:300] if isinstance(value,dict) else ""
   return {"image":image_url,"title":page.get("title","Wikimedia Commons image").replace("File:",""),"license":meta_value("LicenseShortName") or "See source page","artist":meta_value("Artist") or "See source page","source_url":info.get("descriptionurl") or image_url,"provider":"Wikimedia Commons"}
  raise HTTPException(404,detail="No suitable open image was found for this topic.")
 except HTTPException: raise
 except Exception:
  raise HTTPException(502,detail="The related-image search is temporarily unavailable.")
