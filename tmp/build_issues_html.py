import json, html
from pathlib import Path
issues=json.loads(Path('tmp/issues.json').read_text(encoding='utf-8'))
rows=[]
for i in issues:
    title=html.escape(i.get('title') or '')
    ident=html.escape(i.get('id') or '')
    url=html.escape(i.get('url') or '', quote=True)
    due=html.escape(i.get('dueDate') or 'Sin fecha')
    priority=(i.get('priority') or {}).get('name','')
    labels=', '.join(i.get('labels') or [])
    rows.append(f'''<article><div class="top"><span class="id">{ident}</span><span class="status">{html.escape(i.get('status') or '')}</span></div><h2>{title}</h2><p class="summary">Tarea realizada: {title.rstrip('.')}.</p><div class="meta"><span>Prioridad: {html.escape(priority)}</span><span>Vencimiento: {due}</span></div><div class="tags">{html.escape(labels)}</div><a href="{url}">Abrir en Linear</a></article>''')
page='''<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Issues de Fer Cesio</title><style>
@page{size:A4;margin:16mm 15mm 17mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#17212b;margin:0;font-size:10pt}.cover{padding:6mm 0 5mm;border-bottom:2px solid #166b60;margin-bottom:5mm}.eyebrow{font-size:9pt;color:#167568;text-transform:uppercase;letter-spacing:1.2px;font-weight:bold}.cover h1{font-size:24pt;margin:3mm 0 2mm}.sub{color:#53616b;margin:0}.stats{margin-top:4mm;color:#53616b;font-size:9pt}article{border:1px solid #d8e1e3;border-radius:8px;padding:3.2mm 4mm;margin:0 0 3mm;break-inside:avoid} .top{display:flex;justify-content:space-between;align-items:center}.id{font-weight:bold;color:#146b60;font-size:10pt}.status{font-size:8pt;background:#e7f4ee;color:#176044;padding:1mm 2.4mm;border-radius:9px}h2{font-size:11pt;margin:1.5mm 0 1mm;line-height:1.3}.summary{margin:0 0 1.7mm;color:#374550;font-size:9pt}.meta{display:flex;gap:8mm;color:#53616b;font-size:8pt}.tags{color:#77858d;font-size:7.5pt;margin-top:1mm;min-height:2mm}a{font-size:8pt;color:#12685f;text-decoration:none}.footer{position:fixed;bottom:-10mm;left:0;right:0;text-align:center;color:#78858b;font-size:8pt}
</style></head><body><header class="cover"><div class="eyebrow">NutrIA · Linear</div><h1>Issues de Fer Cesio</h1><p class="sub">Resumen de tareas asignadas</p><div class="stats">''' + str(len(issues)) + ''' issues · Estado actual: Done · Generado el 14/11/2026</div></header>''' + '\n'.join(rows) + '''<div class="footer">NutrIA · Issues de Fer Cesio</div></body></html>'''
Path('tmp/issues.html').write_text(page,encoding='utf-8')
