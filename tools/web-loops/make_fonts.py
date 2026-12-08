"""Build fonts.css so capture.py can serve Google Fonts locally (offline capture).
Run `npm i @fontsource-variable/fraunces @fontsource-variable/inter
@fontsource-variable/manrope @fontsource-variable/jetbrains-mono` in ./fonts first."""
import os, re
here = os.path.dirname(os.path.abspath(__file__))
base = os.path.join(here, "fonts/node_modules/@fontsource-variable")
parts = [("fraunces", "full.css", "Fraunces"), ("fraunces", "full-italic.css", "Fraunces"),
         ("inter", "index.css", "Inter"), ("manrope", "index.css", "Manrope"),
         ("jetbrains-mono", "index.css", "JetBrains Mono")]
css = ""
for pkg, f, fam in parts:
    s = open(f"{base}/{pkg}/{f}").read()
    s = re.sub(r"font-family:\s*'[^']+'", f"font-family: '{fam}'", s)
    css += s.replace("url(./files/", f"url(https://fontlocal.test/{pkg}/files/") + "\n"
open(os.path.join(here, "fonts.css"), "w").write(css)
print("fonts.css written")
