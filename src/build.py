"""Compile the art and the shared draw list for Android and the browser."""
from pathlib import Path
import base64,json,re,zlib

ROOT=Path(__file__).resolve().parent.parent
SRC=ROOT/"src"
DST=ROOT/"widgets/bauliere/meimei"

def read(file):
    return (SRC/file).read_text(encoding="utf8")
def write(file,data):
    file.parent.mkdir(parents=True,exist_ok=True)
    file.write_text(data,encoding="utf8",newline="\n")
def js(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(",",":"))
def owl(obj):
    if isinstance(obj,dict):
        return "{"+", ".join(k+": "+owl(v) for k,v in obj.items())+"}"
    return js(obj)
def params(line):
    args=[""]
    level=0
    for c in line[line.index("(")+1:-1]:
        if c=="," and level==0:args.append("")
        else:args[-1]+=c
        level+=int(c in "([")-int(c in ")]")
    return args

images=json.loads(read("sprites.json"))
words=json.loads(read("strings.json"))
assets=[]
for key,entry in images.items():
    names=[]
    for i,url in enumerate(entry["frames"]):
        name=f"img{key}{i}"
        assets.append('  asset '+name+' = base64"'+url+'"')
        names.append(name)
    assets.append('  let frames'+key+' = ['+', '.join(names)+']')
strings=['  strings {']
for lang,entry in words.items():
    strings.append('    '+lang+' {')
    for k,v in entry.items(): strings.append('      '+k+': '+owl(v))
    strings.append('    }')
strings.append('  }')

native=[]
web=[]
for raw in read("scene.txt").splitlines():
    line=raw.strip()
    indent=raw[:len(raw)-len(raw.lstrip())]
    desktop=line
    if line.startswith('blit('):
        name,idx,x,y,*dims=params(line)
        w,h=dims or [images[name]["w"],images[name]["h"]]
        line=f"image(frames{name}[{idx}],{x},{y},{w},{h})"
        desktop=desktop.replace("blit("+name+",",'blit("'+name+'",')
    elif line.startswith('ink('):
        x,y,w,h,c=params(line)
        line=f"rect({x},{y},{w},{h},color: {c})"
    elif line.startswith('label('):
        text,x,y,size,c=params(line)
        line=f"text({text},{x},{y},align: center,size: {size},font: mono,bold: true,color: {c})"
    elif line.startswith("for "):
        desktop=re.sub(r"for (\w+) in range\((.+)\) \{",r"for(let \1=0;\1<(\2);\1++){",line)
    elif line.startswith("rotate("):
        desktop=line[:-1]+";"
    elif line=='}' and rotations and indent==rotations[-1]:
        desktop='g.restore();'
        rotations.pop()
    if not web: rotations=[]
    if line.startswith('rotate('):rotations.append(indent)
    desktop=re.sub(r"(#[\da-fA-F]{6})",r"'\1'",desktop)
    native.append(('          '+indent+line).rstrip())
    web.append(indent+desktop)
assert not rotations
license_text=(ROOT/'LICENSE').read_text(encoding='utf8')
desc="A pocket snow leopard with a paw up for high fives. Feed, pet and play through rain or snow. Discover 11 looks, five landscapes and 20 dishes. github.com/Bauliere/Meimei-widget"
meta={"widgets":{"bauliere/meimei":{"description":"Un leopardo de las nieves que levanta su patita. Dale de comer, acarícialo y juega bajo la lluvia o la nieve. 11 aspectos, cinco paisajes y 20 platos. github.com/Bauliere/Meimei-widget","source":{"description":desc}}}}
write(ROOT/'i18n/es.json',json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
widget=read("widget.template").replace('@LICENSE@','\n'.join(('  // '+l).rstrip() for l in license_text.splitlines())).replace('@DESCRIPTION@',desc).replace('@STRINGS@','\n'.join(strings)).replace('@ASSETS@','\n'.join(assets)).replace('@SCENE@','\n'.join(native))
write(DST/'widget.owl',widget)
print('Widget size',len(widget.encode()))
if (SRC/'page.html').exists():
    data=base64.urlsafe_b64encode(zlib.compress(widget.encode(),9,wbits=-15)).decode().rstrip('=')
    link="intent://simonschubert.github.io/omarchy-widgets/w#Intent;scheme=https;package=dev.omalauncher;S.widget=owl1."+data+";end"
    page=read("page.html").replace('@RUNTIME@',read("demo.js")).replace('@IMAGES@',js(images)).replace('@SCENE@','\n'.join(web)).replace('@STRINGS@',js(words)).replace('@LINK@',link)
    write(ROOT/'docs/index.html',page)
    write(ROOT/'docs/.nojekyll','')
