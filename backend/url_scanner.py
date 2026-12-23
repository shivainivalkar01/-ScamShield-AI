
import re
import ipaddress
from urllib.parse import urlparse


SUSPICIOUS_KEYWORDS = [
    "login",
    "verify",
    "account-suspended",
    "banking",
    "password",
    "wallet",
    "claim-prize",
    "free-gift",
    "urgent",
    "payment",
    "confirm-identity",
    "security-alert",
    "reset-password",
    "update-account",
]

URL_SHORTENERS = [
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "is.gd",
    "cutt.ly",
    "shorturl.at",
    "rb.gy",
    "ow.ly",
    "buff.ly",
    "rebrand.ly",
]


def is_ip_address(hostname: str) -> bool:
    """Check whether the hostname is a valid IPv4 or IPv6 address."""
    try:
        ipaddress.ip_address(hostname)
        return True
    except ValueError:
        return False


def analyze_url(url: str):

    score = 0
    findings = []

    # Normalize URL
    url = url.strip()
    normalized_url = (
        url if "://" in url else f"https://{url}"
    )

    try:
        parsed_url = urlparse(normalized_url)
        hostname = (parsed_url.hostname or "").lower().rstrip(".")

    except ValueError:
        return {
            "url": url,
            "risk_score": 100,
            "risk_level": "High",
            "findings": [{
                "type": "danger",
                "message": "URL contains an invalid hostname or URL format."
            }],
            "analysis_type": "Rule-based preliminary analysis"
        }

    full_url = normalized_url.lower()

    # 1. HTTPS security check
    if parsed_url.scheme.lower() != "https":
        score += 15

        findings.append({
            "type": "warning",
            "message": "Website does not use HTTPS encryption."
        })

    # 2. IP address detection
    if hostname and is_ip_address(hostname):
        score += 25

        findings.append({
            "type": "danger",
            "message": "Website uses an IP address instead of a domain name."
        })

    # 3. URL shortener detection
    if hostname in URL_SHORTENERS:
        score += 20

        findings.append({
            "type": "warning",
            "message": "URL uses a shortened link that may hide its destination."
        })

    # 4. Suspicious keyword detection
    matched_keywords = [
        keyword
        for keyword in SUSPICIOUS_KEYWORDS
        if keyword in full_url
    ]

    if matched_keywords:
        keyword_score = min(len(matched_keywords) * 10, 30)
        score += keyword_score

        findings.append({
            "type": "warning",
            "message": (
                "Suspicious keywords detected: "
                + ", ".join(matched_keywords)
            )
        })

    # 5. Embedded credentials detection
    if parsed_url.username or parsed_url.password:
        score += 30

        findings.append({
            "type": "danger",
            "message": "URL contains embedded login credentials."
        })

    # 6. Suspicious subdomain detection
    if hostname and not is_ip_address(hostname):

        domain_parts = hostname.split(".")

        if len(domain_parts) >= 5:
            score += 10

            findings.append({
                "type": "warning",
                "message": "URL contains an unusually large number of subdomains."
            })

    # 7. Excessive URL length check
    if len(normalized_url) > 200:
        score += 10

        findings.append({
            "type": "warning",
            "message": "URL is unusually long and should be checked carefully."
        })

    # Keep score within 0–100
    score = min(score, 100)

    # Determine risk level
    if score >= 60:
        risk_level = "High"
    elif score >= 25:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    # No suspicious patterns found
    if not findings:
        findings.append({
            "type": "success",
            "message": "No suspicious patterns detected by basic checks."
        })

    return {
        "url": url,
        "risk_score": score,
        "risk_level": risk_level,
        "findings": findings,
        "analysis_type": "Enhanced rule-based preliminary analysis"
    }
