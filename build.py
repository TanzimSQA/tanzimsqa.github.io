"""CLI entry point for the tanzimsqa.github.io Python website engine."""

import argparse
from pathlib import Path

from site_engine.builder import build_site, serve_site
from site_engine.extractor import extract_templates
from site_engine.models import SiteConfig
from site_engine.seo import collect_schema_types, extract_json_ld_graphs, submit_indexnow

ROOT_DIR = Path(__file__).resolve().parent


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Python Static Site Engine for https://tanzimsqa.github.io/"
    )
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("extract", help="Extract modular Jinja2 templates from existing HTML.")
    sub.add_parser("build", help="Build index.html and accounts/index.html from templates.")
    sub.add_parser("verify", help="Validate SEO metadata and JSON-LD @graph.")
    sub.add_parser("indexnow", help="Submit site URLs to IndexNow endpoints.")

    serve_parser = sub.add_parser("serve", help="Run a local Python HTTP preview server.")
    serve_parser.add_argument("--host", default="127.0.0.1")
    serve_parser.add_argument("--port", type=int, default=8000)

    args = parser.parse_args()
    config = SiteConfig()

    if args.command == "extract":
        written = extract_templates(ROOT_DIR)
        print(f"Extracted {len(written)} template files into {ROOT_DIR / 'templates'}")
        for name, path in written.items():
            print(f"  - {name}: {path.relative_to(ROOT_DIR)}")
        return 0

    if args.command == "build":
        outputs = build_site(ROOT_DIR, config)
        for name, path in outputs.items():
            print(f"Built {name}: {path.relative_to(ROOT_DIR)} ({path.stat().st_size} bytes)")
        return 0

    if args.command == "verify":
        graphs = extract_json_ld_graphs(ROOT_DIR / "index.html")
        types = collect_schema_types(graphs)
        print(f"JSON-LD blocks: {len(graphs)}, Schema types: {sorted(types)}")
        return 0

    if args.command == "indexnow":
        results = submit_indexnow(config)
        for endpoint, status in results.items():
            print(f"IndexNow [{endpoint}]: HTTP {status}")
        return 0

    if args.command == "serve":
        serve_site(ROOT_DIR, host=args.host, port=args.port)
        return 0

    return 1


if __name__ == "__main__":
    raise SystemExit(main())
