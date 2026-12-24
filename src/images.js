// Free image search from Wikimedia Commons (no API key needed)
export async function searchImages(q,limit=18){
  const p=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',
    gsrsearch:'filetype:bitmap '+q,gsrnamespace:'6',gsrlimit:String(limit),
    prop:'imageinfo',iiprop:'url',iiurlwidth:'500'})
  const r=await fetch('https://commons.wikimedia.org/w/api.php?'+p)
  if(!r.ok)throw new Error('Search failed '+r.status)
  const d=await r.json()
  return Object.values(d.query?.pages||{}).sort((a,b)=>a.index-b.index)
    .filter(x=>x.imageinfo?.[0]?.thumburl)
    .map(x=>({id:x.pageid,thumb:x.imageinfo[0].thumburl,title:x.title.replace(/^File:|\.\w+$/g,'')}))
}