import {load} from 'cheerio'
import {existsSync,readFileSync,copyFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='https://ivanshevchuk.dev/'
const sample='examples/advertising-reporting/example-output'
mkdirSync('dist/'+sample,{recursive:true})
copyFileSync(sample+'/report.html','dist/'+sample+'/report.html')
const read=path=>readFileSync('dist'+path,'utf8')
const file=path=>path.endsWith('/')?path+'index.html':path
const urls=load(read('/sitemap-0.xml'),{xml:true})('loc').toArray().map(e=>e.children[0].data)
for(const theme of ["dark","light"])assert(read("/field-"+theme+".svg").includes("<polygon"))
const titles=new Set(),descriptions=new Set()
for(const url of urls){
  const path=new URL(url).pathname
  const $=load(read(file(path)))
  assert.equal($('link[rel=canonical]').attr('href'),url)
  assert.equal($('h1').length,1)
  assert(!$('meta[name=robots]').length)
  for(const [set,value] of [[titles,$('title').text()],[descriptions,$('meta[name=description]').attr('content')]]){
    assert(value&&!set.has(value),url)
    set.add(value)
  }
  for(const el of $('a[href],link[href],img[src],script[src],meta[property="og:image"]')){
    const target=new URL(el.attribs.href||el.attribs.src||el.attribs.content,url)
    if(!target.href.startsWith(base))continue
    const dest=file(target.pathname)
    assert(existsSync('dist'+dest),dest)
    if(target.hash)assert(load(read(dest))('[id]').toArray().some(n=>n.attribs.id===target.hash.slice(1)),target.href)
  }
  assert.equal($('meta[property="og:url"]').attr('content'),url)
  assert($('meta[property="og:image"]').attr('content').startsWith(base))
  if(path==='/work/')continue
  const graph=JSON.parse($('script[type="application/ld+json"]').text())['@graph']
  const node=type=>graph.find(n=>n['@type']===type)
  const person=node('Person')
  assert.equal(person['@id'],base+'#ivan')
  assert.equal(person.url,base)
  assert.equal(person.identifier,'ivanshevchuk0')
  assert.equal(load(read('/index.html'))('#ivan').length,1)
  if(path==='/'||path==='/about/')assert.equal(node('ProfilePage').mainEntity['@id'],person['@id'])
  if(path==='/about/'){
    assert.equal(node('ProfilePage').primaryImageOfPage.contentUrl,person.image)
    assert.equal(new URL($('.bio img').attr('src'),base).href,person.image)
  }
  assert.equal(node('WebSite').url,base)
  assert.deepEqual(person.alternateName,['Іван Шевчук'])
  assert.deepEqual(person.sameAs,['https://github.com/ivanshevchuk0','https://www.linkedin.com/in/ivan-shevchuk-7b3484342/','https://ivanshevchuk0.github.io/#ivan'])
  assert(!JSON.stringify(graph).replaceAll('https://ivanshevchuk0.github.io/#ivan','').includes('https://ivanshevchuk0.github.io/'))
  assert(existsSync('dist'+new URL(person.image).pathname))
  assert(node('WebSite')&&(node('ProfilePage')||node('WebPage')))
  if(path!=='/')assert(node('BreadcrumbList'))
  if(path.split('/').length>3)assert.equal((node('Article')||node('TechArticle')).author['@id'],person['@id'])
}
assert(urls.includes(base)&&urls.includes(base+'about/'))
assert(read('/robots.txt').includes(base+'sitemap.xml'))
assert(read('/sitemap.xml').includes(base+'sitemap-0.xml'))
console.log('Verified',urls.length,'canonical pages')
