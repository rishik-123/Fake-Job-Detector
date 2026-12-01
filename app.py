
import re
import joblib

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="Fake Job Scam Detector")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict this to your frontend URL before deployment
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("model/job_scam_model.joblib")


class MessageRequest(BaseModel):
    message: str = Field(min_length=10, max_length=10000)


RED_FLAG_PATTERNS = {
    "upfront payment": [
        r"\bregistration fee\b",
        r"\bprocessing fee\b",
        r"\btraining fee\b",
        r"\bjoining fee\b",
        r"\b(?:document\s+)?verification fee\b",
        r"\bsecurity\s+(?:and\s+document\s+verification\s+)?(?:fee|deposit)\b",
        r"\brefundable\s+(?:₹|rs\.?|\$|usd|inr)?\s*[\d,]+\s+(?:security|verification|registration|processing|courier|laptop|booking)?\s*(?:and\s+\w+\s+)*(?:fee|deposit)\b",
        r"\bpay to apply\b",
        r"\bpay first\b",
        r"\b(?:courier|laptop)\s+(?:fee|deposit|charge)\b",
    ],
    "unrealistic promises": [
        r"\bguaranteed job\b",
        r"\bearn money instantly\b",
        r"\bno interview\s+(?:is\s+)?required\b",
        r"\bwithout\s+(?:any\s+)?interview\b",
        r"\bdirect job offer\b",
        r"\bearn\s+\d+\s+daily\b",
        r"\bwork\s+1\s+hour\s+earn\b",
    ],
    "sensitive information requests": [
        r"\b(?:send|share)\s+(?:your\s+)?otp\b",
        r"\bbank password\b",
        r"\bcard pin\b",
        r"\bupi pin\b",
        r"\bbank account number\b",
        r"\brouting details\b",
    ],
    "pressure tactics": [
        r"\blimited time offer\b",
        r"\bapply immediately\b",
        r"\burgent hiring\b",
        r"\blast chance\b",
        r"\bwithin\s+\d+\s+hours?\b",
        r"\bconfirm your seat\b",
    ],
    "unusual communication": [
        r"\bcontact only on telegram\b",
        r"\bwhatsapp only\b",
        r"\bdownload telegram\b",
        r"\btelegram\b",
        r"\bwhatsapp\b",
        r"\b(?:via|on|download)\s+signal\b",
        r"\btext-based interviews?\b",
        r"\bchat screening\b",
        r"\bmessage\s+(?:us\s+|our\s+\w+\s+)*on\s+(?:telegram|whatsapp|signal)\b",
        r"\bcontact\s+(?:us\s+|our\s+\w+\s+)*on\s+(?:telegram|whatsapp|signal)\b",
        r"\b[\w.]*(?:hr|hiring|careers|recruit(?:ment|er)?)\w*@(?:gmail|yahoo|hotmail|outlook)\.com\b",
    ],
    "financial_trap": [
        r"\be-?check\b",
        r"\bcertified vendor\b",
        r"\bapproved vendor\b",
        r"\border your macbook\b",
        r"\bworkstation kit\b",
        r"\bstipend check\b",
    ],
    "generic_greeting": [
        r"\bhello candidate\b",
        r"\bdear candidate\b",
        r"\bsenior screening board\b",
    ],
    "credential_phishing": [
        r"\blogin credentials\b",
        r"\bverify your linkedin\b",
        r"\bverify your account\b",
        r"\bunlock your offer\b",
        r"\bmessage is currently locked\b",
        r"\blimited visibility\b",
        r"\bforfeit your candidacy\b",
        r"\baction required\b",
        r"\bdear member\b",
        r"\bconfidential interview invitation\b",
    ],
}

FREE_EMAIL_PROVIDERS = {
    "gmail.com",
    "yahoo.com",
    "outlook.com",
    "hotmail.com",
    "protonmail.com",
}

OFFICIAL_BRAND_DOMAINS = {
    "linkedin": ("linkedin.com",),
    "deloitte": ("deloitte.com",),
    "infosys": ("infosys.com",),
    "tcs": ("tcs.com",),
    "wipro": ("wipro.com",),
    "accenture": ("accenture.com",),
    "google": ("google.com",),
    "microsoft": ("microsoft.com",),
    "amazon": ("amazon.com", "amazon.in"),
    "capgemini": ("capgemini.com",),
}

SUSPICIOUS_URL_PATH_RE = re.compile(
    r"/(?:auth|login|verify-account|verify|unlock-offer)(?:[/?#]|$)", re.IGNORECASE
)

POSITIVE_TRUST_RE = re.compile(
    r"\b(?:phone call|introductory call|video call|technical interview|careers page|req\s*id|job\s*id)\b",
    re.IGNORECASE,
)


def _domain_matches_official(domain: str, official_domains: tuple) -> bool:
    return any(
        domain == off or domain.endswith("." + off) for off in official_domains
    )


def _deduplicate_phrases(phrases: list) -> list:
    """Remove redundant substring matches while preserving order."""
    ordered = sorted(set(phrases), key=len, reverse=True)
    kept = []
    for p in ordered:
        if not any(p in existing for existing in kept):
            kept.append(p)
    return kept


def inspect_urls_and_domains(message: str) -> tuple:
    """Inspect URLs and email domains without penalizing valid corporate/startup TLDs."""
    spoof_matches = []
    free_email_matches = []

    urls = re.findall(r"https?://[^\s<>\"']+", message, re.IGNORECASE)
    url_hosts = []
    for raw_url in urls:
        lower_url = raw_url.lower()
        if lower_url.startswith("http://"):
            spoof_matches.append(f"insecure http link: {raw_url}")
        if SUSPICIOUS_URL_PATH_RE.search(lower_url):
            spoof_matches.append(f"suspicious link path: {raw_url}")
        host_match = re.match(r"https?://([^/:?#]+)", lower_url)
        if host_match:
            url_hosts.append(host_match.group(1).lstrip("www."))

    email_domains = [
        d.lower()
        for d in re.findall(r"[\w.+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})", message)
    ]

    # Flag free public email providers separately under unusual communication
    for domain in email_domains:
        if domain in FREE_EMAIL_PROVIDERS:
            free_email_matches.append(f"free email provider: {domain}")

    # Only flag lookalike domains containing known brands that do not match official domains
    for domain in url_hosts + email_domains:
        for brand, official_domains in OFFICIAL_BRAND_DOMAINS.items():
            if brand in domain and not _domain_matches_official(domain, official_domains):
                spoof_matches.append(f"lookalike domain: {domain}")

    return _deduplicate_phrases(spoof_matches), _deduplicate_phrases(free_email_matches)


def has_positive_trust_signals(message: str) -> bool:
    """Check for legitimate recruitment indicators and valid corporate domains."""
    if POSITIVE_TRUST_RE.search(message):
        return True

    email_domains = [
        d.lower()
        for d in re.findall(r"[\w.+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})", message)
    ]
    urls = re.findall(r"https://([^/:?#\s<>\"']+)", message, re.IGNORECASE)
    url_hosts = {u.lower().lstrip("www.") for u in urls}

    for domain in email_domains:
        if domain not in FREE_EMAIL_PROVIDERS:
            # Valid corporate domain matching a https:// link or company name in body
            brand_token = domain.split(".")[0]
            if domain in url_hosts or (
                len(brand_token) >= 3
                and re.search(rf"\b{re.escape(brand_token)}\b", message, re.IGNORECASE)
            ):
                return True

    return False


def find_red_flags(message):
    text = message.lower()
    found = []

    spoof_matches, free_email_matches = inspect_urls_and_domains(message)
    if spoof_matches:
        found.append({
            "category": "spoofed_domain",
            "matched_phrases": spoof_matches,
        })

    for category, patterns in RED_FLAG_PATTERNS.items():
        matches = []
        for pattern in patterns:
            for m in re.finditer(pattern, text):
                phrase = m.group(0).strip()
                if phrase:
                    matches.append(phrase)
        if category == "unusual communication" and free_email_matches:
            matches.extend(free_email_matches)
        deduped = _deduplicate_phrases(matches)
        if deduped:
            found.append({
                "category": category,
                "matched_phrases": deduped
            })

    return found


def get_suggestions(flags):
    if not flags:
        return [
            "No major red-flag phrases were detected, but always confirm the role on the company's official careers page.",
            "Keep interview scheduling and offer discussions on the recruiter's official corporate email domain.",
            "Remember that legitimate employers never ask for upfront fees, OTPs, or banking passwords.",
        ]

    suggestions = []
    categories = {item["category"] for item in flags}
    phrases_by_cat = {
        item["category"]: item.get("matched_phrases", []) for item in flags
    }

    def add_tip(tip: str):
        if tip not in suggestions:
            suggestions.append(tip)

    if "spoofed_domain" in categories:
        flagged = ", ".join(phrases_by_cat["spoofed_domain"][:2])
        add_tip(
            f"Do not click or trust the flagged link/domain ({flagged}). Open a new tab and go directly to the company's official website."
        )
        add_tip(
            "Check the sender domain spelling carefully—phishing domains often add words like '-hiring', '-verify', or '-portal' to mimic real brands."
        )

    if "credential_phishing" in categories:
        add_tip(
            "Never enter your LinkedIn, email, or job-portal login credentials through a link in an unsolicited message."
        )
        add_tip(
            "If you already submitted your password on a suspicious page, change it immediately and enable two-factor authentication (2FA)."
        )

    if "sensitive information requests" in categories:
        add_tip(
            "Never share OTPs, banking passwords, card PINs, UPI PINs, or bank account/routing numbers with a recruiter."
        )
        add_tip(
            "If you already shared an OTP or banking credentials, contact your bank immediately to block or secure your account."
        )

    if "upfront payment" in categories:
        add_tip(
            "Do not pay any registration, security, or document verification fee—legitimate employers do not charge candidates to apply or secure a seat."
        )
        add_tip(
            "If you already sent money, report the transaction to your bank or payment provider's fraud helpline right away."
        )

    if "financial_trap" in categories:
        add_tip(
            "Never deposit an e-check or buy laptops/equipment from a 'certified vendor'—fake checks bounce after your payment is sent."
        )
        add_tip(
            "Legitimate employers provision and ship work hardware directly through internal IT without asking you to pay a vendor."
        )

    if "unrealistic promises" in categories:
        add_tip(
            "Be skeptical of 'no interview required', guaranteed placement, or unusually high daily/monthly pay claims."
        )

    if "pressure tactics" in categories:
        add_tip(
            "Do not let short deadlines (e.g., 'within a few hours') rush you—genuine hiring teams give candidates reasonable time to verify offers."
        )

    if "unusual communication" in categories:
        add_tip(
            "Verify the recruiter using the contact details on the company's official website rather than continuing on Telegram, WhatsApp, or free webmail."
        )

    if "generic_greeting" in categories:
        add_tip(
            "Confirm that the message references a real job requisition ID or application you actually submitted on the employer's official portal."
        )

    return suggestions


@app.get("/")
def home():
    return {"status": "Fake Job Scam Detector API is running"}


HIGH_RISK_CATEGORIES = {
    "spoofed_domain",
    "credential_phishing",
    "upfront payment",
    "financial_trap",
    "sensitive information requests",
}

CATEGORY_WEIGHTS = {
    "spoofed_domain": 0.38,
    "credential_phishing": 0.38,
    "upfront payment": 0.28,
    "financial_trap": 0.28,
    "sensitive information requests": 0.32,
    "unrealistic promises": 0.14,
    "pressure tactics": 0.10,
    "unusual communication": 0.10,
    "generic_greeting": 0.08,
}

CATEGORY_FLOORS = {
    "spoofed_domain": 0.85,
    "credential_phishing": 0.85,
    "upfront payment": 0.80,
    "financial_trap": 0.80,
    "sensitive information requests": 0.82,
}


def calculate_risk_probability(
    ml_probability: float, flags: list, message: str
) -> float:
    """Balance ML score with red-flag severity and positive corporate trust signals."""
    if not flags:
        if has_positive_trust_signals(message):
            return max(0.03, min(0.24, ml_probability - 0.18))
        return min(0.30, ml_probability) if ml_probability < 0.45 else ml_probability

    flag_boost = sum(
        CATEGORY_WEIGHTS.get(item["category"], 0.10) for item in flags
    )
    categories = {item["category"] for item in flags}
    has_high_risk = bool(categories & HIGH_RISK_CATEGORIES)

    if has_high_risk:
        floor = max(CATEGORY_FLOORS.get(cat, 0.80) for cat in categories)
        return min(0.98, max(floor, ml_probability + flag_boost))

    # Medium-risk only (1-2 signals without high-risk traps): 40% - 70%
    return min(0.70, max(0.45, ml_probability + flag_boost))


@app.post("/predict")
def predict(request: MessageRequest):
    message = request.message.strip()

    if len(message.split()) < 5:
        return {
            "prediction": "Insufficient information",
            "risk_probability": None,
            "warning": "Please provide the complete job message for analysis.",
            "red_flags": [],
            "suggestions": [
                "Paste the full message, including the job description "
                "and recruiter claims, after removing personal information."
            ]
        }

    ml_probability = float(model.predict_proba([message])[0][1])
    flags = find_red_flags(message)
    probability = calculate_risk_probability(ml_probability, flags, message)

    # Screening threshold combining ML probability and detected red flags.
    if probability >= 0.40 or len(flags) >= 1:
        prediction = "Potentially Suspicious"
    else:
        prediction = "No Strong Scam Signals Detected"

    return {
        "prediction": prediction,
        "risk_probability": round(probability * 100, 2),
        "red_flags": flags,
        "suggestions": get_suggestions(flags),
        "disclaimer": (
            "This is an automated screening result, not proof "
            "that a job or recruiter is genuine or fraudulent."
        )
    }
