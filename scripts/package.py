"""Build standalone demos from the same source folders as the previews."""
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

registry = Path('src/registry')
output = Path('public/downloads')
output.mkdir(exist_ok=True)
package = json.loads(Path('package.json').read_text())
versions = package['dependencies'] | package['devDependencies']
for item in json.loads((registry / 'catalog.json').read_text()):
    slug = item['id']
    folder = registry / slug
    dependencies = ['react', 'react-dom', *item['dependencies']]
    tools = ['typescript', 'vite', '@vitejs/plugin-react', '@types/react', '@types/react-dom']
    manifest = {
        'name': slug, 'private': True, 'type': 'module',
        'scripts': {'dev': 'vite', 'build': 'tsc --noEmit && vite build'},
        'dependencies': {key: versions[key] for key in dependencies},
        'devDependencies': {key: versions[key] for key in tools},
    }
    config = "import react from '@vitejs/plugin-react'\n"
    plugins = 'react()'
    if 'tailwindcss' in dependencies:
        config += "import tailwind from '@tailwindcss/vite'\n"
        plugins += ', tailwind()'
    with ZipFile(output / f'{slug}.zip', 'w', ZIP_DEFLATED) as archive:
        for file in sorted(folder.rglob('*')):
            if file.is_file() and not file.name.startswith('.'):
                archive.write(file, 'src' / file.relative_to(folder))
        if slug == 'keyboard':
            archive.write('public/keypress.wav')
        if slug == 'filmstrip':
            for file in sorted(Path('public/photos').glob('*')):
                archive.write(file)
        archive.writestr('package.json', json.dumps(manifest, indent=2))
        archive.writestr('vite.config.js', config + 'export default {plugins: [' + plugins + ']}\n')
        archive.write('tsconfig.app.json','tsconfig.json')
        archive.writestr('index.html', f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{item['name']}</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>""")
        archive.writestr('src/main.tsx', """import { createRoot } from 'react-dom/client'
import App from './App'
createRoot(document.getElementById('root')!).render(<App />)
""")
        archive.writestr('README.md', f"""# {item['name']}

Run `npm install` and `npm run dev` with Node 22.12+.
Run `npm run build` for production. Start with src/App.tsx.
{item['hint']} The generation prompt is in src/prompt.md.
Replace the sample content, artwork and links before publishing.
""")
        assert {'src/App.tsx', 'src/prompt.md', 'src/main.tsx'} <= set(archive.namelist())
