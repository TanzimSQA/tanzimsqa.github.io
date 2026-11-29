"""Typed data models for the Tanzim Rahman (TanzimSQA) portfolio site."""

from dataclasses import dataclass, field
from typing import List


@dataclass(frozen=True)
class SocialLink:
    platform: str
    url: str
    handle: str
    rel: str = "noopener noreferrer"


@dataclass(frozen=True)
class SiteConfig:
    site_name: str = "Tanzim Rahman (TanzimSQA)"
    title: str = "Tanzim Rahman — Official Website, SQA Engineering & Verified Accounts"
    base_url: str = "https://tanzimsqa.github.io"
    google_site_verification: str = "dmbVGxKYKJWBZS_Xx5zSj8GHBcG01Nb4nX2QygpzLS8"
    indexnow_key: str = "c0329ff072f54eb3a1f427774dc6d6ea"
    author: str = "Tanzim Rahman"
    role: str = "Software Quality Assurance (SQA) Engineer"
    company: str = "Koy Jabo"
    location: str = "Dhaka, Bangladesh"
    email: str = "tanzimsqa@gmail.com"
    social_links: List[SocialLink] = field(
        default_factory=lambda: [
            SocialLink("GitHub", "https://github.com/TanzimSQA", "@TanzimSQA"),
            SocialLink("LinkedIn", "https://www.linkedin.com/in/tanzimsqa/", "in/tanzimsqa"),
            SocialLink("Facebook", "https://www.facebook.com/tanzim.rahman.sqa/", "tanzim.rahman.sqa"),
            SocialLink("Instagram", "https://www.instagram.com/tanzim.sqa", "@tanzim.sqa"),
            SocialLink("Accounts", "https://tanzimsqa.github.io/accounts/", "Official Directory"),
        ]
    )
    indexnow_urls: List[str] = field(
        default_factory=lambda: [
            "https://tanzimsqa.github.io/",
            "https://tanzimsqa.github.io/accounts/",
            "https://tanzimsqa.github.io/saucedemo-playwright-automation/",
            "https://tanzimsqa.github.io/playwright-api-testing-framework/",
        ]
    )
