"""Rebuild both portable editions from the editable source."""
import json
from pathlib import Path
root=Path(__file__).parent
source=(root/'index.in').read_text(encoding='utf-8').replace('<!--STUDIO-->',(root/'studio.in').read_text(encoding='utf-8')+(root/'language.in').read_text(encoding='utf-8')+(root/'school.in').read_text(encoding='utf-8')+(root/'lab6.in').read_text(encoding='utf-8')+(root/'lab9.in').read_text(encoding='utf-8')+(root/'book8.in').read_text(encoding='utf-8')+(root/'mind7.in').read_text(encoding='utf-8')).replace('/*STUDIO*/',(root/'studio.css').read_text(encoding='utf-8')+(root/'language.css').read_text(encoding='utf-8')+(root/'school.css').read_text(encoding='utf-8')+(root/'lab6.css').read_text(encoding='utf-8')+(root/'lab9.css').read_text(encoding='utf-8')+(root/'book8.css').read_text(encoding='utf-8')+(root/'mind7.css').read_text(encoding='utf-8'))
bundle='\n'.join((root/name).read_text(encoding='utf-8') for name in ['model.js','art.js','curriculum.js','challenges.js','concepts.js','visual.js','storage.js','language.js','counting.js','lessons.js','school.js','neuron.js','sensor7.js','hybrid.js','environment7.js','inquiry7.js','lessons8.js','memory8.js','lens8.js','reader8.js','release9.js','select9.js','cases9.js','app.js','studio.js','output.js','classroom.js','lab6.js','explore7.js','mind7.js','book8.js','lab9.js'])
worker='\n'.join((root/f).read_text(encoding='utf-8') for f in ['vision6.js','learner6.js','worker6.js'])
assert '</script' not in worker
source=source.replace('/*WORKER6*/',worker)
data=root/'course8'
album=json.loads((data/'album.json').read_text())
# Keep a small selection of actual classroom photos per symbol.
selected=[[0,1,2,5,6,7,8,9],[0,1,3,6,7,8,9,11],[0,1,2,3,5,6,8,11],[0,3,5,6,7,8,9,11],[0,1,2,3,4,7,9,10],[1,2,3,5,6,8,9,11],[0,1,3,4,6,7,10,11],[0,2,3,4,5,6,7,9],[0,1,2,3,4,5,7,11],[0,1,3,4,6,7,9,10]]+[list(range(8))]*5
gallery=[{str(i):group[i] for i in pick} for group,pick in zip(album,selected)]
assets={'cold9':json.loads((root/'training'/'cold-start9.json').read_text())['hybrid']['events'],'baseline9':json.loads((root/'training'/'learned8.json').read_text()),'lens':json.loads((data/'lens.json').read_text()),'steps':json.loads((data/'photo-steps.json').read_text()),'gallery':gallery}
bundle='const assets8='+json.dumps(assets,separators=(',',':'))+';\n'+bundle
html=source.replace('/*BUNDLE*/',bundle)
(root/'Pip.html').write_text(html,encoding='utf-8')
checkpoint=root/'training'/'selected9.json'
if checkpoint.exists():
    saved=json.dumps(json.loads(checkpoint.read_text(encoding='utf-8')),ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    portable=html.replace('load(initial||fresh());','load(initial||upgrade('+saved+'));').replace("'pip-lab.v9'","'pip-trained.v9'")
    (root/'Pip_trained.html').write_text(portable,encoding='utf-8')
