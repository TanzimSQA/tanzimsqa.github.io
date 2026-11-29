"""Jinja2 static site builder and local Python HTTP preview server."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Dict

from jinja2 import Environment, FileSystemLoader, select_autoescape

from .models import SiteConfig


def create_jinja_env(templates_dir: Path) -> Environment:
    """Create a configured Jinja2 Environment for portfolio templates."""
    return Environment(
        loader=FileSystemLoader(str(templates_dir)),
        autoescape=select_autoescape(enabled_extensions=("html", "xml"), default_for_string=False),
        keep_trailing_newline=True,
    )


def build_site(root_dir: Path, config: SiteConfig | None = None) -> Dict[str, Path]:
    """Render templates into production index.html and accounts/index.html."""
    cfg = config or SiteConfig()
    templates_dir = root_dir / "templates"
    if not templates_dir.exists():
        raise FileNotFoundError(
            f"Templates directory not found at {templates_dir}. Run 'python build.py extract' first."
        )

    env = create_jinja_env(templates_dir)
    context = {"site": cfg}
    outputs: Dict[str, Path] = {}

    index_template = env.get_template("index.html")
    rendered_index = index_template.render(**context)
    index_out = root_dir / "index.html"
    index_out.write_text(rendered_index, encoding="utf-8")
    outputs["index"] = index_out

    accounts_tpl_path = templates_dir / "accounts.html"
    if accounts_tpl_path.exists():
        accounts_template = env.get_template("accounts.html")
        rendered_accounts = accounts_template.render(**context)
        accounts_out = root_dir / "accounts" / "index.html"
        accounts_out.parent.mkdir(parents=True, exist_ok=True)
        accounts_out.write_text(rendered_accounts, encoding="utf-8")
        outputs["accounts"] = accounts_out

    return outputs


def serve_site(root_dir: Path, host: str = "127.0.0.1", port: int = 8000) -> None:
    """Serve the built static site locally using Python's built-in HTTP server."""
    handler = partial(SimpleHTTPRequestHandler, directory=str(root_dir))
    server = ThreadingHTTPServer((host, port), handler)
    print(f"Serving {root_dir} at http://{host}:{port}/ (Ctrl+C to stop)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        server.server_close()
