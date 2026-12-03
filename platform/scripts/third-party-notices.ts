import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {CHART_UPSTREAM_NOTICES} from '../src/data/chart-notices'
/** Retain production dependency licenses, including bundled chart transitive packages. */
export function thirdPartyNotices(root=process.cwd()){
 const lock=JSON.parse(readFileSync(join(root,'package-lock.json'),'utf8')) as {packages:Record<string,{dev?:boolean}>}
 let text='# Third-party notices\n\nPrivate delivery; included dependencies retain their licenses.\n\n'+CHART_UPSTREAM_NOTICES+'\n'
 const boundary=resolve(root,'node_modules')+sep
 for(const [name,record] of Object.entries(lock.packages).sort(([a],[b])=>a.localeCompare(b))){
  if(!name.startsWith('node_modules/')||record.dev)continue
  const directory=resolve(root,name)
  if(!directory.startsWith(boundary)||!existsSync(join(directory,'package.json')))continue
  const pkg=JSON.parse(readFileSync(join(directory,'package.json'),'utf8')) as {name:string;version:string;license?:string}
  text+=`\n## ${pkg.name} ${pkg.version}\nLicense: ${pkg.license??'See dependency license'}\n`
  for(const file of readdirSync(directory).filter(f=>/^(license|ofl|copying)/i.test(f))){try{text+='\n'+readFileSync(join(directory,file),'utf8')+'\n'}catch{/* A license directory is not text. */}}
 }
 const embeddedQR = join(root, '..', 'licenses', 'qrcode.react', 'qrcodegen-LICENSE')
 text += '\n## QR Code generator embedded in qrcode.react\n\n' + readFileSync(embeddedQR, 'utf8') + '\n'
 return text
}
