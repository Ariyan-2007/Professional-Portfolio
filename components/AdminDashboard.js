"use client";
import { useEffect, useState } from "react";
import Markdown from "./Markdown";
const emptyPost = {title:"",summary:"",body:"",category:"",tags:"",status:"draft"};
const emptyPlaylist = {title:"",description:"",url:"",mood:"",status:"draft"};
async function request(data) {
  const res = await fetch("/api/admin", data ? {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data),cache:"no-store"} : {cache:"no-store"});
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Request failed.");
  return result;
}

function Field({ label, value, onChange, max, required=false, multiline=false, type="text", placeholder }) {
  const props = {value,onChange:e=>onChange(e.target.value),maxLength:max,required,placeholder};
  return <label>{label}{multiline ? <textarea {...props} rows={label==="Markdown body"?14:3}/> : <input {...props} type={type}/>}</label>;
}

export default function AdminDashboard({ authenticated }) {
  const [password,setPassword] = useState("");
  const [data,setData] = useState(null);
  const [mode,setMode] = useState("post");
  const [entry,setEntry] = useState(emptyPost);
  const [preview,setPreview] = useState(false);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const load = async () => setData(await request());
  useEffect(()=>{if(authenticated) load().catch(e=>setError(e.message));},[authenticated]);
  async function run(action) {
    setBusy(true);setError("");setMessage("");
    try { await action(); } catch(e){setError(e.message);} finally {setBusy(false);}
  }
  const update = key => value => setEntry(p=>({...p,[key]:value}));
  const reset = type => {setMode(type);setEntry(type==="post"?{...emptyPost}:{...emptyPlaylist});setPreview(false);setMessage("");setError("");};
  if(!authenticated) return <form className="content-card admin-login admin-form" onSubmit={e=>{e.preventDefault();run(async()=>{await request({action:"login",password});window.location.reload();});}}>
    <label>Admin password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required maxLength={256}/></label>
    <button className="content-button" disabled={busy}>{busy?"Signing in…":"Sign in"}</button>
    {error&&<p role="alert" className="content-error">{error}</p>}
  </form>;
  return <>
    <div className="admin-toolbar"><div className="content-actions"><button className={"content-button "+(mode==="post"?"":"secondary")} type="button" onClick={()=>reset("post")} disabled={busy}>Blog posts</button><button className={"content-button "+(mode==="playlist"?"":"secondary")} type="button" onClick={()=>reset("playlist")} disabled={busy}>Playlists</button></div><button className="content-button secondary" type="button" onClick={()=>run(async()=>{await request({action:"logout"});window.location.reload();})} disabled={busy}>Sign out</button></div>
    {message&&<p role="status" className="content-success">{message}</p>}
    {error&&<p role="alert" className="content-error">{error}</p>}
    <div className="admin-grid">
      <section className="content-card admin-entries"><h2>{mode==="post"?"Articles":"Playlists"}</h2><button type="button" className="content-button secondary" onClick={()=>reset(mode)} disabled={busy}>+ New {mode==="post"?"article":"playlist"}</button>
        {!data?<p>Loading saved content…</p>:(mode==="post"?data.posts:data.playlists).length===0?<p>No saved entries.</p>:<ul className="admin-entry-list">{(mode==="post"?data.posts:data.playlists).map(item=><li key={item.id}><button type="button" disabled={busy} className={"admin-entry "+(entry.id===item.id?"selected":"")} onClick={()=>{setEntry({...item});setPreview(false);setMessage("");setError("");}}><strong>{item.title}</strong><span>{item.status}</span></button></li>)}</ul>}
      </section>
      <section className="content-card admin-editor"><h2>{entry.id?"Edit":"New"} {mode==="post"?"article":"playlist"}</h2>
        <form className="admin-form" onSubmit={e=>{e.preventDefault();run(async()=>{await request({...entry,action:mode==="post"?"savePost":"savePlaylist"});await load();reset(mode);setMessage(entry.status==="published"?"Published successfully.":"Draft saved.");});}}>
          <Field label="Title" value={entry.title} onChange={update("title")} max={160} required/>
          {mode==="post"?<>
            <Field label="Summary" value={entry.summary} onChange={update("summary")} max={400} required multiline/>
            <div className="admin-fields"><Field label="Category" value={entry.category} onChange={update("category")} max={60}/><Field label="Tags (comma-separated)" value={entry.tags} onChange={update("tags")} max={250}/></div>
            <Field label="Markdown body" value={entry.body} onChange={update("body")} max={50000} multiline required placeholder="Write your thoughts in Markdown…"/>
            <button className="content-button secondary" type="button" aria-expanded={preview} onClick={()=>setPreview(!preview)}>{preview?"Hide preview":"Preview article"}</button>
            {preview&&<div className="admin-preview"><Markdown text={entry.body}/></div>}
          </>:<>
            <Field label="Music URL" value={entry.url} onChange={update("url")} max={2000} required type="url" placeholder="https://open.spotify.com/playlist/…"/>
            <Field label="Description" value={entry.description} onChange={update("description")} max={800} multiline/>
            <Field label="Mood" value={entry.mood} onChange={update("mood")} max={60}/>
          </>}
          <label>Visibility<select value={entry.status} onChange={e=>update("status")(e.target.value)}><option value="draft">Draft — private</option><option value="published">Published — public</option></select></label>
          <div className="content-actions"><button className="content-button" disabled={busy}>{busy?"Working…":entry.status==="published"?"Publish changes":"Save draft"}</button>{entry.id&&<button className="content-button danger" type="button" disabled={busy} onClick={()=>{if(window.confirm("Permanently delete this entry?"))run(async()=>{await request({action:mode==="post"?"deletePost":"deletePlaylist",id:entry.id});await load();reset(mode);setMessage("Entry deleted.");});}}>Delete</button>}</div>
        </form>
      </section>
    </div>
  </>;
}
