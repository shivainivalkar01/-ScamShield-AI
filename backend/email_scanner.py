
import re
from urllib.parse import urlparse


EMAIL_PATTERN = re.compile(
    r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"
)

PUBLIC_EMAIL_PROVIDERS = [
    "gmail.com",
    "yahoo.com",
    "outlook.com",
    "hotmail.com",
]

EMAIL_CHECKS = [
    {
        "pattern": r"urgent|immediately|act now|limited time|within 24 hours",
        "points": 18,
        "message": "Urgent or pressure-based language detected.",
    },
    {
        "pattern": r"verify your account|account suspended|account blocked|confirm your identity",
        "points": 22,
        "message": "Account verification or suspension language detected.",
    },
    {
        "pattern": r"password|otp|one time password|cvv|card number|bank details",
        "points": 25,
        "message": "Sensitive information request detected.",
    },
    {
        "pattern": r"winner|lottery|claim your prize|free reward|congratulations",
        "points": 18,
        "message": "Suspicious prize or reward claim detected.",
    },
    {
        "pattern": r"click here|login now|update payment|reset password",
        "points": 18,
        "message": "Potentially suspicious action request detected.",
    },
    {
        "pattern": r"gift card|wire transfer|send money|payment required",
        "points": 20,
        "message": "Unusual payment request detected.",
    },
]


def analyze_email(sender: str, subject: str, content: str):

    score = 0
    findings = []

    sender = sender.strip().lower()
    subject = subject.strip()
    content = content.strip()

    text = f"{subject} {content}".lower()

    # 1. Sender validation
    if not EMAIL_PATTERN.match(sender):

        score += 15

        findings.append(
            "Sender email address format appears invalid."
        )

    else:

        domain = sender.split("@")[-1]

        if domain in PUBLIC_EMAIL_PROVIDERS:

            findings.append(
                "Sender uses a public email provider. "
                "This alone does not indicate fraud."
            )

    # 2. Suspicious language detection
    for check in EMAIL_CHECKS:

        if re.search(check["pattern"], text, re.IGNORECASE):

            score += check["points"]

            findings.append(check["message"])

    # 3. Extract URLs
    urls = re.findall(
        r"https?://[^\s<>\"']+|www\.[^\s<>\"']+",
        text,
        re.IGNORECASE
    )

    # Remove common trailing punctuation
    urls = [
        url.rstrip(".,!?;:)")
        for url in urls
    ]

    urls = list(dict.fromkeys(urls))

    if urls:

        findings.append(
            f"{len(urls)} link(s) found in the email. "
            "Verify their destination before opening."
        )

    # 4. URL shortener detection
    shorteners = [
        "bit.ly",
        "tinyurl.com",
        "t.co",
        "cutt.ly",
        "is.gd",
    ]

    for url in urls:

        normalized = url if "://" in url else f"https://{url}"

        hostname = (urlparse(normalized).hostname or "").lower()

        if hostname in shorteners:

            score += 20

            findings.append(
                "URL shortening service detected. "
                "The actual destination may be hidden."
            )

            break

    # 5. Unusual domain extensions
    for url in urls:

        normalized = url if "://" in url else f"https://{url}"

        hostname = (urlparse(normalized).hostname or "").lower()

        if re.search(r"\.(ru|xyz|top|click|buzz)$", hostname):

            score += 15

            findings.append(
                "A potentially unusual domain extension was detected."
            )

            break

    # 6. Final risk score
    score = min(score, 95)

    if score >= 60:
        risk = "High Risk"

    elif score >= 25:
        risk = "Medium Risk"

    else:
        risk = "Low Risk"

    if not findings:

        findings.append(
            "No suspicious patterns were detected by the current checks."
        )

    return {
        "score": score,
        "risk": risk,
        "findings": findings,
        "urls": urls,
        "analysis_type": "Python-based heuristic email analysis",
    }
