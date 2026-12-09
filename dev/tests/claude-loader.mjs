// Offline invocation check. The response is fixed and only boolean observations are recorded.
import http from 'node:http'
import { spawn } from 'node:child_process'
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import path from 'node:path'
const config = await mkdtemp(path.join(tmpdir(),'scene-claude-'))
const project = path.join(config,'project')
const install = path.join(project,'.claude','skills','flow')
await mkdir(path.dirname(install),{recursive:true})
await cp(fileURLToPath(new URL('../../.claude/skills/flow/',import.meta.url)),install,{recursive:true})
const observed = {requests:0,skillBody:false,scriptReference:false,expandedSkillDir:false}
const server = http.createServer(async (req,res) => {
  if (req.method !== 'POST' || !req.url.startsWith('/v1/messages')) { res.writeHead(404).end(); return }
  let body = ''
  for await (const part of req) body += part
  const message = JSON.parse(body)
  observed.requests++
  observed.advertised ||= body.includes('Design, describe, prototype and verify stateful interactive UI')
  observed.slashAsText ||= body.includes('/flow Explore a synthetic')
  observed.offeredSkillTool ||= (message.tools ?? []).some(tool => tool.name === 'Skill')
  observed.skillBody ||= body.includes('Design a place to do the work, then prove')
  observed.scriptReference ||= body.includes('scripts/workbench.mjs')
  observed.expandedSkillDir ||= body.replaceAll('\\\\','/').includes('/skills/flow') && !body.includes('${CLAUDE_SKILL_DIR}')
  const head = {id:'msg_mock',type:'message',role:'assistant',model:message.model,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:1,output_tokens:0}}
  if (!message.stream) {
    res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({...head,content:[{type:'text',text:'LOCAL_RECEIPT'}],stop_reason:'end_turn'}))
    return
  }
  res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'})
  const emit = (type,fields) => res.write('event: '+type+'\ndata: '+JSON.stringify({type,...fields})+'\n\n')
  emit('message_start',{message:head})
  emit('content_block_start',{index:0,content_block:{type:'text',text:''}})
  emit('content_block_delta',{index:0,delta:{type:'text_delta',text:'LOCAL_RECEIPT'}})
  emit('content_block_stop',{index:0})
  emit('message_delta',{delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:1}})
  emit('message_stop',{});res.end()
})
await new Promise((res,rej)=>{server.once('error',rej);server.listen(0,'127.0.0.1',res)})
try {
  const args=['--setting-sources','project','--strict-mcp-config','--no-session-persistence','--tools','Skill','--output-format','json','-p','/flow Explore a synthetic library reading station.']
  const env={}
  for (const key of ['PATH','Path','SystemRoot','WINDIR','COMSPEC','USERPROFILE','HOME','TEMP','TMP','PATHEXT','APPDATA','LOCALAPPDATA','ProgramFiles','ProgramFiles(x86)']) if(process.env[key]) env[key]=process.env[key]
  Object.assign(env,{CLAUDE_CONFIG_DIR:path.join(config,'settings'),ANTHROPIC_BASE_URL:'http://127.0.0.1:'+server.address().port,ANTHROPIC_API_KEY:'local-synthetic-fixture',CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC:'1',DISABLE_AUTOUPDATER:'1',NO_PROXY:'127.0.0.1,localhost'})
  const p=spawn(process.env.CLAUDE_BIN||'claude',args,{env,cwd:project,windowsHide:true,stdio:['ignore','pipe','pipe']})
  let stdout='',stderr=''
  p.stdout.on('data',s=>stdout+=s)
  p.stderr.on('data',s=>stderr+=s)
  const timer=setTimeout(()=>p.kill(),25000)
  const code=await new Promise((res,rej)=>{p.on('error',rej);p.on('close',res)})
  clearTimeout(timer)
  let result={}
  try{result=JSON.parse(stdout)}catch{}
  observed.exit=code
  observed.mockReceipt=result.result==='LOCAL_RECEIPT'
  observed.unknownCommand=/unknown (skill|command)/i.test(String(result.result))
  if(!observed.mockReceipt && !observed.requests){console.log('CLI diagnostic: '+String(result.result||stderr||stdout).slice(0,500))}
  console.log(JSON.stringify(observed))
  if (process.env.SCENE_EVIDENCE_DIR) {
    await mkdir(process.env.SCENE_EVIDENCE_DIR,{recursive:true})
    await writeFile(path.join(process.env.SCENE_EVIDENCE_DIR,'claude-loader-result.json'),JSON.stringify(observed,null,2)+'\n')
  }
  if(!(observed.skillBody && observed.scriptReference && observed.expandedSkillDir && observed.mockReceipt && code===0)) process.exitCode=1
} finally {
  await new Promise(res=>{server.close(res);server.closeAllConnections()})
  await rm(config,{recursive:true,force:true})
}
