"""SEO, Schema.org @graph validation, and IndexNow submission utilities."""

import json
from pathlib import Path
from typing import Any, Dict, List

import requests
from bs4 import BeautifulSoup

from .models import SiteConfig

REQUIRED_GRAPH_TYPES = {
    "WebSite",
    "ProfilePage",
    "BreadcrumbList",
    "Person",
    "SoftwareSourceCode",
    "FAQPage",
}

INDEXNOW_ENDPOINTS = (
    "https://api.indexnow.org/indexnow",
    "https://www.bing.com/indexnow",
)


def extract_json_ld_graphs(html_path: Path) -> List[Dict[str, Any]]:
    """Parse all JSON-LD <script type='application/ld+json'> blocks in an HTML file."""
    soup = BeautifulSoup(html_path.read_text(encoding="utf-8"), "html.parser")
    graphs: List[Dict[str, Any]] = []
    for script in soup.find_all("script", attrs={"type": "application/ld+json"}):
        raw = script.string or script.get_text()
        if raw and raw.strip():
            graphs.append(json.loads(raw))
    return graphs


def collect_schema_types(graphs: List[Dict[str, Any]]) -> set[str]:
    """Return all Schema.org @type values found across JSON-LD @graph entries."""
    found: set[str] = set()
    for block in graphs:
        if "@type" in block:
            t = block["@type"]
            if isinstance(t, list):
                found.update(t)
            else:
                found.add(t)
        for node in block.get("@graph", []):
            t = node.get("@type")
            if isinstance(t, list):
                found.update(t)
            elif isinstance(t, str):
                found.add(t)
    return found


def submit_indexnow(config: SiteConfig | None = None, timeout: int = 15) -> Dict[str, int]:
    """Submit portfolio URLs to IndexNow endpoints and return HTTP status codes."""
    cfg = config or SiteConfig()
    payload = {
        "host": "tanzimsqa.github.io",
        "key": cfg.indexnow_key,
        "keyLocation": f"{cfg.base_url}/{cfg.indexnow_key}.txt",
        "urlList": cfg.indexnow_urls,
    }
    headers = {"Content-Type": "application/json; charset=utf-8"}
    results: Dict[str, int] = {}
    for endpoint in INDEXNOW_ENDPOINTS:
        resp = requests.post(endpoint, json=payload, headers=headers, timeout=timeout)
        results[endpoint] = resp.status_code
    return results
