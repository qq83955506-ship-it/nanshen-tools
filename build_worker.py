#!/usr/bin/env python3
"""Embed all static files (gzip+base64) into _worker.js for CF Pages direct upload.
Regenerate after editing source files: python3 build_worker.py
Deploy (needs user approval card for Cloudflare execute):
  1. POST /accounts/{id}/pages/projects {name:"nanshen-tools",production_branch:"main"}
  2. POST /accounts/{id}/pages/projects/nanshen-tools/deployments
     multipart: manifest={}, branch=main, _worker.js file"""
import base64, gzip, json, mimetypes, pathlib

root = pathlib.Path(__file__).parent
skip = {"_worker.js", "build_worker.py", "README.md"}
files = {}
for p in sorted(root.rglob("*")):
    if p.is_file() and p.name not in skip and ".git" not in p.parts:
        rel = "/" + p.relative_to(root).as_posix()
        ctype = mimetypes.guess_type(p.name)[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json"):
            ctype += "; charset=utf-8"
        files[rel] = [ctype, base64.b64encode(gzip.compress(p.read_bytes(), 9)).decode()]

worker = """const FILES = %s;
async function serve(entry, cache) {
  const raw = Uint8Array.from(atob(entry[1]), c => c.charCodeAt(0));
  const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream, { headers: { "Content-Type": entry[0], "Cache-Control": cache } });
}
export default {
  async fetch(request) {
    const url = new URL(request.url);
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    const entry = FILES[path];
    if (!entry) {
      if (!path.includes(".")) return serve(FILES["/index.html"], "no-cache");
      return new Response("Not Found", { status: 404 });
    }
    return serve(entry, path === "/index.html" ? "no-cache" : "public, max-age=86400");
  }
};
""" % json.dumps(files)
(root / "_worker.js").write_text(worker, encoding="utf-8")
print(f"{len(files)} files, _worker.js {len(worker)} bytes")
