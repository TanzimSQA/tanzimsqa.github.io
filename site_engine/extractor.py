"""Extract modular Jinja2 templates and partials from existing HTML."""

from pathlib import Path
from typing import Dict, List, Tuple

from bs4 import BeautifulSoup, Comment, Tag


SECTION_MAP: List[Tuple[str, str]] = [
    ("hero", "hero"),
    ("interactive-lab", "interactive-lab"),
    ("expertise", "expertise"),
    ("projects", "projects"),
    ("deliverables", "deliverables"),
    ("credentials", "credentials"),
    ("experience", "experience"),
    ("articles", "articles"),
    ("faq", "faq"),
]


def _serialize_node(node: object) -> str:
    if isinstance(node, Comment):
        return f"<!--{node}-->"
    return str(node)


def _inner_html(tag: Tag) -> str:
    return "".join(_serialize_node(child) for child in tag.contents).strip()


def extract_templates(root_dir: Path) -> Dict[str, Path]:
    """Decompose root index.html and accounts/index.html into Jinja2 templates."""
    index_path = root_dir / "index.html"
    accounts_path = root_dir / "accounts" / "index.html"

    templates_dir = root_dir / "templates"
    partials_dir = templates_dir / "partials"
    partials_dir.mkdir(parents=True, exist_ok=True)

    soup = BeautifulSoup(index_path.read_text(encoding="utf-8"), "html.parser")
    written: Dict[str, Path] = {}

    # 1. Head partial
    head_tag = soup.head
    if head_tag is None:
        raise ValueError("index.html is missing <head>")
    head_file = partials_dir / "head.html"
    head_file.write_text(_inner_html(head_tag) + "\n", encoding="utf-8")
    written["head"] = head_file

    body = soup.body
    if body is None:
        raise ValueError("index.html is missing <body>")

    body_attrs = " ".join(
        f'{k}="{" ".join(v) if isinstance(v, list) else v}"'
        for k, v in body.attrs.items()
    )
    html_tag = soup.find("html")
    html_attrs = (
        " ".join(
            f'{k}="{" ".join(v) if isinstance(v, list) else v}"'
            for k, v in html_tag.attrs.items()
        )
        if html_tag
        else 'lang="en" class="scroll-smooth dark"'
    )

    # 2. Skip link / pre-header elements + header
    pre_header_parts: List[str] = []
    header_tag = body.find("header")
    for child in body.contents:
        if child is header_tag:
            break
        s = _serialize_node(child).strip()
        if s:
            pre_header_parts.append(s)

    if header_tag is not None:
        header_content = "\n".join(pre_header_parts + [str(header_tag)]).strip()
        header_file = partials_dir / "header.html"
        header_file.write_text(header_content + "\n", encoding="utf-8")
        written["header"] = header_file

    # 3. Main sections
    main_tag = body.find("main", id="main-content") or body.find("main")
    if main_tag is None:
        raise ValueError("index.html is missing <main>")

    main_sections = main_tag.find_all("section", recursive=False)
    section_includes: List[str] = []
    for idx, sec in enumerate(main_sections):
        sec_id = sec.get("id") or ("hero" if idx == 0 else f"section_{idx}")
        slug = sec_id.replace("-", "_")
        sec_file = partials_dir / f"{slug}.html"
        sec_file.write_text(str(sec).strip() + "\n", encoding="utf-8")
        written[slug] = sec_file
        section_includes.append(f'    {{% include "partials/{slug}.html" %}}')

    # 4. Footer
    footer_tag = body.find("footer")
    if footer_tag is not None:
        footer_file = partials_dir / "footer.html"
        footer_file.write_text(str(footer_tag).strip() + "\n", encoding="utf-8")
        written["footer"] = footer_file

    # 5. Trailing elements after footer (toast, modals, scripts)
    trailing_parts: List[str] = []
    past_footer = False
    for child in body.contents:
        if child is footer_tag:
            past_footer = True
            continue
        if past_footer:
            s = _serialize_node(child).strip()
            if s:
                trailing_parts.append(s)

    trailing_file = partials_dir / "trailing_scripts.html"
    trailing_file.write_text("\n".join(trailing_parts).strip() + "\n", encoding="utf-8")
    written["trailing_scripts"] = trailing_file

    # 6. Master Jinja2 template: templates/index.html
    index_tpl = (
        "<!DOCTYPE html>\n"
        f"<html {html_attrs}>\n"
        "<head>\n"
        '  {% include "partials/head.html" %}\n'
        "</head>\n"
        f"<body {body_attrs}>\n"
        '  {% include "partials/header.html" %}\n'
        '  <main id="main-content">\n'
        + "\n".join(section_includes)
        + "\n  </main>\n"
        '  {% include "partials/footer.html" %}\n'
        '  {% include "partials/trailing_scripts.html" %}\n'
        "</body>\n"
        "</html>\n"
    )
    index_tpl_file = templates_dir / "index.html"
    index_tpl_file.write_text(index_tpl, encoding="utf-8")
    written["index_template"] = index_tpl_file

    # 7. Accounts template
    if accounts_path.exists():
        acc_tpl_file = templates_dir / "accounts.html"
        acc_tpl_file.write_text(accounts_path.read_text(encoding="utf-8"), encoding="utf-8")
        written["accounts_template"] = acc_tpl_file

    return written
