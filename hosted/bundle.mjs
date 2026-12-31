import fs from 'node:fs'
const html=fs.readFileSync('dist/index.html','utf8')
const file=ext=>fs.readFileSync('dist/assets/'+fs.readdirSync('dist/assets').find(x=>x.endsWith(ext)),'utf8')
fs.mkdirSync('release',{recursive:true})
fs.writeFileSync('release/index.html',html.replace(/<script type="module"[^>]*><\/script>/,()=>'<script type="module">'+file('.js').replaceAll(/<\/script/gi,'<\\/script')+'</script>').replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+file('.css')+'</style>'))
for(const name of ['robots.txt','sitemap.xml']) fs.copyFileSync('dist/'+name,'release/'+name)
