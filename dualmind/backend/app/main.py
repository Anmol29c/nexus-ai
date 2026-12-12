import os, base64, time, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from typing import Literal
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

load_dotenv()
app = FastAPI(title="SYNVORA API", version="1.0.0")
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
 prompt: str = Field(min_length=3, max_length=600)
category_feeds = [
 ("World", "https://feeds.bbci.co.uk/news/world/rss.xml"),
 ("Technology", "https://feeds.bbci.co.uk/news/technology/rss.xml"),
 ("Science", "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml"),
 ("Space", "https://www.nasa.gov/feed/"),
]
@app.get("/health")
def health():
 return {"status":"ok","service":"synvora-api","features":["ai","live-rss-news","contextual-image-generation"]}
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
 headers={"User-Agent":"SYNVORA/1.0 (educational news reader)"}
 async with httpx.AsyncClient(timeout=9,follow_redirects=True,headers=headers) as client:
  async def read_feed(label,url):
   try:
    res=await client.get(url); res.raise_for_status()
    root=ET.fromstring(res.content)
    items=[]
    for node in root.findall(".//item")[:8]:
     title=(node.findtext("title") or "").strip()
     link=(node.findtext("link") or "").strip()
     desc=(node.findtext("description") or "").strip()
     pub=(node.findtext("pubDate") or "").strip()
     if title and link.startswith("http"):
      clean=ET.fromstring("<root>"+desc+"</root>") if "<" in desc else None
      if clean is not None: desc=" ".join(clean.itertext())
      items.append({"title":title,"url":link,"summary":desc[:280],"published":pub,"category":label,"source":url.split("/")[2]})
    # Atom feeds such as NASA
    if not items:
     ns={"a":"http://www.w3.org/2005/Atom"}
     for node in root.findall(".//a:entry",ns)[:8]:
      title=(node.findtext("a:title",default="",namespaces=ns) or "").strip()
      link_node=node.find("a:link",ns); link=link_node.attrib.get("href","") if link_node is not None else ""
      desc=(node.findtext("a:summary",default="",namespaces=ns) or node.findtext("a:content",default="",namespaces=ns) or "").strip()
      pub=(node.findtext("a:updated",default="",namespaces=ns) or "").strip()
      if title and link.startswith("http"): items.append({"title":title,"url":link,"summary":desc[:280],"published":pub,"category":label,"source":url.split("/")[2]})
    return items
   except Exception: return []
  results=await __import__("asyncio").gather(*(read_feed(label,url) for label,url in category_feeds))
 all_items=[item for group in results for item in group]
 all_items.sort(key=lambda x:x.get("published",""),reverse=True)
 return {"items":all_items[:28],"updated_at":datetime.now(timezone.utc).isoformat(),"sources":["BBC News","NASA"],"note":"Headlines are retrieved live from publisher RSS feeds. Open the original source for full reporting."}
@app.post("/api/visual")
def generate_visual(request: VisualRequest):
 key=os.getenv("GEMINI_API_KEY")
 if not key: raise HTTPException(503,detail="Image generation is not configured.")
 try:
  client=genai.Client(api_key=key)
  prompt=("Create one polished, age-appropriate educational editorial illustration that visually explains this topic: "+request.prompt+". "
          "Use a clear central subject, thoughtful composition, rich but restrained colors, no text, no logos, no watermark, no real person's likeness. "
          "For health or science topics, make it an accurate non-graphic conceptual illustration.")
  response=client.models.generate_content(
   model=os.getenv("GEMINI_IMAGE_MODEL","gemini-2.5-flash-image"),
   contents=prompt,
   config=types.GenerateContentConfig(response_modalities=["IMAGE"],image_config=types.ImageConfig(aspect_ratio="16:9"))
  )
  for part in response.parts:
   if part.inline_data:
    raw=part.inline_data.data
    mime=part.inline_data.mime_type or "image/png"
    return {"image":f"data:{mime};base64,{base64.b64encode(raw).decode('ascii')}","model":os.getenv("GEMINI_IMAGE_MODEL","gemini-2.5-flash-image")}
  raise HTTPException(502,detail="The image model did not return an image.")
 except HTTPException: raise
 except Exception:
  raise HTTPException(502,detail="Image generation is unavailable for this request or model. Try again later.")
