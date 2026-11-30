"""Pytest SQA verification suite for the tanzimsqa.github.io Python site engine."""

from pathlib import Path
from urllib.parse import urlparse

from bs4 import BeautifulSoup

from site_engine.builder import build_site
from site_engine.models import SiteConfig
from site_engine.seo import (
    REQUIRED_GRAPH_TYPES,
    collect_schema_types,
    extract_json_ld_graphs,
)

ROOT_DIR = Path(__file__).resolve().parent.parent


def test_build_site_outputs_exist() -> None:
    outputs = build_site(ROOT_DIR, SiteConfig())
    assert outputs["index"].exists()
    assert outputs["index"].stat().st_size > 100_000
    assert outputs["accounts"].exists()
    assert outputs["accounts"].stat().st_size > 10_000


def test_seo_meta_and_canonical() -> None:
    cfg = SiteConfig()
    soup = BeautifulSoup((ROOT_DIR / "index.html").read_text(encoding="utf-8"), "html.parser")

    assert soup.title is not None and "Tanzim Rahman" in soup.title.get_text()

    gsv = soup.find("meta", attrs={"name": "google-site-verification"})
    assert gsv is not None and gsv.get("content") == cfg.google_site_verification

    desc = soup.find("meta", attrs={"name": "description"})
    assert desc is not None and len(desc.get("content", "")) > 50

    canonical = soup.find("link", attrs={"rel": "canonical"})
    assert canonical is not None and canonical.get("href") == "https://tanzimsqa.github.io/"

    og_title = soup.find("meta", attrs={"property": "og:title"})
    assert og_title is not None and og_title.get("content")

    tw_card = soup.find("meta", attrs={"name": "twitter:card"})
    assert tw_card is not None and tw_card.get("content")


def test_schema_org_graph_integrity() -> None:
    graphs = extract_json_ld_graphs(ROOT_DIR / "index.html")
    assert len(graphs) >= 1
    found_types = collect_schema_types(graphs)
    missing = REQUIRED_GRAPH_TYPES - found_types
    assert not missing, f"Missing Schema.org types: {missing}"


def test_accessibility_landmarks_and_zero_cls_avatar() -> None:
    soup = BeautifulSoup((ROOT_DIR / "index.html").read_text(encoding="utf-8"), "html.parser")

    assert soup.find("header") is not None
    assert soup.find("nav") is not None
    assert soup.find("main", id="main-content") is not None
    assert soup.find("footer", id="contact") is not None
    assert len(soup.find_all("h1")) == 1

    avatar = soup.find("img", src=lambda s: bool(s and "profile.jpg" in s))
    assert avatar is not None
    assert avatar.get("width") == "460"
    assert avatar.get("height") == "460"


def test_required_static_and_crawl_files_exist() -> None:
    required_files = [
        "styles.css",
        "script.js",
        "profile.jpg",
        "robots.txt",
        "llms.txt",
        "sitemap.xml",
        "feed.xml",
        "c0329ff072f54eb3a1f427774dc6d6ea.txt",
        "google96547f51e83915d8.html",
    ]
    for filename in required_files:
        assert (ROOT_DIR / filename).exists(), f"Missing required file: {filename}"


def test_referenced_local_assets_exist() -> None:
    soup = BeautifulSoup((ROOT_DIR / "index.html").read_text(encoding="utf-8"), "html.parser")
    for tag in soup.find_all(["a", "img", "link", "script"]):
        attr = "href" if tag.name in ("a", "link") else "src"
        val = tag.get(attr)
        if not val or val.startswith(("#", "mailto:", "tel:", "javascript:", "data:")):
            continue
        parsed = urlparse(val)
        if parsed.scheme in ("http", "https"):
            continue
        local_path = (ROOT_DIR / parsed.path.lstrip("/")).resolve()
        if parsed.path.endswith((".pdf", ".png", ".jpg", ".jpeg", ".css", ".js")):
            assert local_path.exists(), f"Broken local asset reference: {val}"


def test_no_leaked_html_comment_text_in_body() -> None:
    soup = BeautifulSoup((ROOT_DIR / "index.html").read_text(encoding="utf-8"), "html.parser")
    body_text = soup.body.get_text(" ", strip=True) if soup.body else ""
    for leaked in (
        "Accessible Skip to Content Link",
        "Ambient Background Grids",
        "Sticky Glassmorphism Header",
        "Toast Notification Popup",
        "Floating Back to Top Button",
    ):
        assert leaked not in body_text, f"Uncommented text leaked into body: {leaked}"


def test_advanced_ui_components_present() -> None:
    soup = BeautifulSoup((ROOT_DIR / "index.html").read_text(encoding="utf-8"), "html.parser")
    for elem_id in (
        "scrollProgressBar",
        "heroTelemetryCanvas",
        "commandPalette",
        "openCmdPaletteBtn",
        "scrollRingCircle",
        "labUtcClock",
        "btnCopyLabLog",
        "btnCopyApiJson",
    ):
        assert soup.find(id=elem_id) is not None, f"Missing enhanced UI element: #{elem_id}"


def test_all_form_controls_have_labels() -> None:
    soup = BeautifulSoup((ROOT_DIR / "index.html").read_text(encoding="utf-8"), "html.parser")
    label_fors = {lbl.get("for") for lbl in soup.find_all("label") if lbl.get("for")}
    for field in soup.find_all(["input", "select", "textarea"]):
        if field.get("type") == "hidden":
            continue
        fid = field.get("id")
        inside_label = field.find_parent("label") is not None
        assert (fid in label_fors) or inside_label, f"Form control missing <label for>: {field}"


def test_no_background_square_grid_lines() -> None:
    html = (ROOT_DIR / "index.html").read_text(encoding="utf-8")
    css = (ROOT_DIR / "styles.css").read_text(encoding="utf-8")
    assert "bg-grid-blueprint" not in html
    assert "bg-grid-blueprint" not in css


def test_wave2_interactive_controls_present() -> None:
    soup = BeautifulSoup((ROOT_DIR / "index.html").read_text(encoding="utf-8"), "html.parser")
    for elem_id in (
        "certSearch",
        "certMatchCount",
        "btnToggleAllCerts",
        "taxonomyGrid",
        "articleSearch",
        "articleMatchCount",
        "btnToggleAllArticles",
        "faqAccordion",
        "sectionRail",
    ):
        assert soup.find(id=elem_id) is not None, f"Missing Wave 2 UI element: #{elem_id}"
    assert len(soup.select(".faq-toggle")) == 4


def test_wave3_advanced_ui_upgrades_present() -> None:
    soup = BeautifulSoup((ROOT_DIR / "index.html").read_text(encoding="utf-8"), "html.parser")
    for elem_id in (
        "pipelineFlowBar",
        "btnTabComponent",
        "panelComponent",
        "compStackSelect",
        "compFaultSelect",
        "btnRunComponentGate",
        "certPreviewModal",
        "skillsEmptyState",
        "certEmptyState",
        "articlesEmptyState",
    ):
        assert soup.find(id=elem_id) is not None, f"Missing Wave 3 UI element: #{elem_id}"
    html = (ROOT_DIR / "index.html").read_text(encoding="utf-8")
    assert "Space+Grotesk" in html or "Space Grotesk" in html
    assert "playwright-api-testing-framework" in html
    assert "7533001018826113024" in html
