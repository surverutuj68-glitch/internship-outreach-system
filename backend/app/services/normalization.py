import re
from urllib.parse import urlparse

_LEGAL_SUFFIXES = {
    "inc",
    "incorporated",
    "llc",
    "ltd",
    "limited",
    "corp",
    "corporation",
    "pvt",
    "private",
    "co",
    "company",
    "gmbh",
    "llp",
    "plc",
    "technologies",
    "technology",
}

# Only strip generic legal suffixes during duplicate checks; keep domain/tech words like
# "technologies" only if we want strict legal suffix stripping. Let's keep strict legal suffixes
# so "Acme Technologies" and "Acme" are not falsely merged!
_STRICT_LEGAL_SUFFIXES = {
    "inc",
    "incorporated",
    "llc",
    "ltd",
    "limited",
    "corp",
    "corporation",
    "pvt",
    "private",
    "co",
    "gmbh",
    "llp",
    "plc",
}


def normalize_company_name(name: str | None) -> str:
    """Normalize a company name for duplicate detection."""
    if not name:
        return ""
    cleaned = name.lower().replace("&", " and ")
    cleaned = re.sub(r"[^a-z0-9\s]", " ", cleaned)
    tokens = [tok for tok in cleaned.split() if tok]
    while len(tokens) > 1 and tokens[-1] in _STRICT_LEGAL_SUFFIXES:
        tokens.pop()
    return " ".join(tokens)


def extract_domain(url: str | None) -> str | None:
    """Extract normalized root/host domain from a website URL (stripping www. and port)."""
    if not url or not url.strip():
        return None
    raw = url.strip()
    candidate = raw if "://" in raw else f"https://{raw}"
    parsed = urlparse(candidate)
    host = (parsed.hostname or "").lower().strip()
    if not host:
        return None
    if host.startswith("www."):
        host = host[4:]
    return host or None
