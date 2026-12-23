
import re


def analyze_image_text(text: str):
    text = text.strip()

    if not text:
        return {
            "score": 0,
            "risk": "No Text Found",
            "findings": ["No readable text was detected in the image."],
            "urls": [],
            "analysis_type": "Image OCR scam analysis",
        }

    normalized_text = re.sub(r"\s+", " ", text.lower())

    findings = []
    score = 0

    patterns = [
        (
            [
                "account suspended",
                "account has been suspended",
                "account is suspended",
                "your account is suspended",
                "your google ads account",
                "has been suspended",
                "suspended for",
                "circumventing systems",
                "account blocked",
                "account disabled",
                "account restricted",
            ],
            35,
            "Account suspension, restriction, or policy violation warning detected."
        ),
        (
            [
                "verify your account",
                "verify immediately",
                "confirm your account",
                "update your account details",
                "account verification",
            ],
            20,
            "Account verification request detected."
        ),
        (
            [
                "click here",
                "click the link",
                "open this link",
                "submit an appeal",
                "act now",
            ],
            10,
            "The message asks the reader to take an immediate action."
        ),
        (
            [
                "password",
                "otp",
                "one time password",
                "credit card",
                "bank details",
                "personal information",
            ],
            25,
            "Sensitive information or credential-related terms detected."
        ),
        (
            [
                "guaranteed returns",
                "guaranteed profit",
                "double your money",
                "risk free investment",
                "amazing returns",
                "huge returns",
            ],
            30,
            "Unrealistic or guaranteed investment return claims detected."
        ),
        (
            [
                "bitcoin",
                "crypto investment",
                "cryptocurrency investment",
                "investment opportunity",
                "trading signals",
            ],
            15,
            "Cryptocurrency or investment-related promotional content detected."
        ),
        (
            [
                "you have won",
                "claim your prize",
                "free reward",
                "congratulations winner",
                "claim now",
            ],
            25,
            "Prize or reward-related scam language detected."
        ),
        (
            [
                "send money",
                "pay processing fee",
                "urgent payment",
                "transfer funds",
                "pay now",
            ],
            25,
            "Unusual or urgent payment request detected."
        ),
        (
            [
                "limited time",
                "offer expires",
                "last chance",
                "immediately",
                "within 24 hours",
            ],
            10,
            "Urgency or pressure-based language detected."
        ),
        (
            [
                "official support",
                "customer support",
                "technical support",
                "contact our team",
            ],
            5,
            "Support or impersonation-related wording detected; verify the source."
        ),
    ]

    for keywords, points, finding in patterns:
        if any(keyword in normalized_text for keyword in keywords):
            score += points
            findings.append(finding)

    urls = re.findall(
        r"(?:https?://|www\.)[^\s<>\"']+",
        text,
        flags=re.IGNORECASE
    )

    if urls:
        findings.append("One or more URLs were detected in the image text.")

        for url in urls:
            clean_url = url.rstrip(".,;:!?)]}")

            if re.search(
                r"\.(?:xyz|top|click|work|buzz|tk|ml|ga|cf)(?:/|$)",
                clean_url,
                flags=re.IGNORECASE
            ):
                score += 20
                findings.append(
                    "A URL with an unusual or commonly abused domain extension was detected."
                )

    score = min(score, 100)

    if score >= 60:
        risk = "High"
    elif score >= 25:
        risk = "Medium"
    else:
        risk = "Low"

    if not findings:
        findings.append(
            "No known scam patterns were detected. This does not guarantee that the image is safe."
        )

    return {
        "score": score,
        "risk": risk,
        "findings": findings,
        "urls": urls,
        "analysis_type": "Python-based image OCR scam analysis",
    }
