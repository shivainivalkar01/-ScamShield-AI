
import re


PATTERNS = [
    {
        "regex": r"urgent|immediately|act now|within \d+ hours|limited time",
        "title": "Urgency and pressure tactics",
        "description": "The message creates urgency and may pressure the recipient into acting without verification.",
        "severity": "medium",
    },
    {
        "regex": r"otp|one.time.password|verification code|pin number",
        "title": "Sensitive verification information",
        "description": "The message references OTPs, PINs or verification codes. Never share these with anyone.",
        "severity": "high",
    },
    {
        "regex": r"bank account|credit card|debit card|cvv|password|account details",
        "title": "Financial or account information request",
        "description": "The message contains references to sensitive financial or account information.",
        "severity": "high",
    },
    {
        "regex": r"won a prize|lottery|claim your reward|lucky winner|free gift",
        "title": "Prize or reward claim",
        "description": "Unexpected prize claims can be used to collect personal information or payments.",
        "severity": "medium",
    },
    {
        "regex": r"click here|verify your account|account blocked|account suspended",
        "title": "Possible phishing language",
        "description": "The message uses language commonly associated with account-verification phishing attempts.",
        "severity": "high",
    },
    {
        "regex": r"pay now|send money|processing fee|transfer money|payment required",
        "title": "Payment request",
        "description": "The message requests payment or money transfer. Verify the recipient independently.",
        "severity": "high",
    },
    {
        "regex": r"https?://|www\.",
        "title": "External link detected",
        "description": "The message contains a web link. Avoid opening it until its destination is independently verified.",
        "severity": "medium",
    },
    {
        "regex": r"bit\.ly|tinyurl|t\.co|is\.gd|cutt\.ly",
        "title": "URL shortener detected",
        "description": "A shortened URL hides its final destination and should be treated cautiously.",
        "severity": "medium",
    },
]


def analyze_message(message: str):

    text = message.lower()
    findings = []

    for pattern in PATTERNS:
        if re.search(pattern["regex"], text):
            findings.append({
                "title": pattern["title"],
                "description": pattern["description"],
                "severity": pattern["severity"],
            })

    high_count = sum(
        1 for item in findings if item["severity"] == "high"
    )

    medium_count = sum(
        1 for item in findings if item["severity"] == "medium"
    )

    score = min(95, high_count * 28 + medium_count * 14)

    if score >= 60:
        risk = "High Risk"
    elif score >= 25:
        risk = "Medium Risk"
    else:
        risk = "Low Risk"

    return {
        "score": score,
        "risk": risk,
        "findings": findings,
        "highCount": high_count,
        "mediumCount": medium_count,
        "analysis_type": "Python-based heuristic message analysis",
    }
