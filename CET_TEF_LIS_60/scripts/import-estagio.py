"""Importação editorial: python scripts/import-estagio.py <pasta dos PDFs>.
Requer pymupdf e pypdf; não é necessário para executar a aplicação.
Conserva os originais, códigos e páginas. Coordenadas separam células;
o layout do pypdf recupera URLs que ultrapassam os limites das células.
"""
import json,re,shutil,sys
from pathlib import Path
import pymupdf
from pypdf import PdfReader
root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]); target=root/'data/estagio'; target.mkdir(parents=True,exist_ok=True)
pdf=next(source.glob('Entidades de acolhimento*.pdf')); doc=pymupdf.open(pdf); reader=PdfReader(pdf); rows=[]
for number,page in enumerate(doc,1):
 spans=[s for b in page.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans']]
 codes=sorted([s for s in spans if s['bbox'][0]<85 and re.fullmatch(r'\d{4,8}',s['text'].strip())],key=lambda s:s['bbox'][1])
 layout={r[0]:r for line in reader.pages[number-1].extract_text(extraction_mode='layout').splitlines() if re.match(r'^\s*\d{4,8}\s',line) for r in [re.split(r'\s{2,}',line.strip())]}
 for i,code in enumerate(codes):
  y=code['bbox'][1]; low=(codes[i-1]['bbox'][1]+y)/2 if i else y-13; high=(codes[i+1]['bbox'][1]+y)/2 if i+1<len(codes) else y+13
  cells=[[] for _ in range(5)]
  for s in spans:
   x,top=s['bbox'][:2]; t=s['text'].strip()
   if s is code or not low<=top<high or not t: continue
   center=(s['bbox'][0]+s['bbox'][2])/2; col=0 if center<316 else 1 if center<420 else 2 if center<505 else 3 if x<753 else 4
   cells[col].append(t)
  name,locality,district,contact,vacancies=[' '.join(c) for c in cells]
  original=layout.get(code['text'].strip(),[])
  urls=[v for v in original if re.match(r'^(https?://|www\.|[^ ]+@)',v)]
  if urls: contact=urls[0]
  assert name and district,(number,code['text'],cells)

  districtSource=district
  aliases={'Açores, S.Miguel':'Açores, São Miguel','Santarem':'Santarém','R. A. da Madeira':'Madeira'}
  corrections={'1001410':'Aveiro','177063':'Setúbal','1003160':'Setúbal'}
  district=corrections.get(code['text'].strip(),aliases.get(district,district))
  rows.append(dict(districtSource=districtSource, districtCorrected=code['text'].strip() in corrections, code=code['text'].strip(),name=name,locality=locality or 'Não indicada',district=district,contact=contact,vacancies=int(vacancies) if vacancies.isdigit() else None, vacancyNote=vacancies if vacancies and not vacancies.isdigit() else '',page=number))
assert len(rows)==len({e['code'] for e in rows}), 'Códigos duplicados'
assert len(rows)==sum(len(re.findall(r'^\s*\d{4,8}\s',p.extract_text(extraction_mode='layout'),re.M)) for p in reader.pages), 'Contagem divergente do PDF'
shutil.copyfile(pdf,target/'entidades.pdf'); shutil.copyfile(next(source.glob('Regulamento de Estágio*.pdf')),target/'regulamento.pdf')
(target/'entidades.json').write_text(json.dumps(dict(source=pdf.name,entities=rows),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'{len(rows)} entidades importadas de {len(doc)} páginas.')



