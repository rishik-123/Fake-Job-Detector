import re
import numpy as np
from sklearn.base import BaseEstimator, TransformerMixin


class TextSignalExtractor(BaseEstimator, TransformerMixin):
    """Extracts structural URL, email, and urgency features from job messages."""

    _HTTP_RE = re.compile(r"http://[^\s<>\"']+", re.IGNORECASE)
    _URL_RE = re.compile(r"https?://[^\s<>\"']+", re.IGNORECASE)
    _FREE_EMAIL_RE = re.compile(
        r"\b[\w.+-]+@(?:gmail|yahoo|hotmail|outlook)\.com\b", re.IGNORECASE
    )
    _URGENCY_RE = re.compile(
        r"\b(?:urgent|immediately|within\s+\d+\s+hours?|limited time|last chance|action required|forfeit)\b",
        re.IGNORECASE,
    )
    _CREDENTIAL_RE = re.compile(
        r"\b(?:login credentials|verify your|unlock your offer|otp|bank password|card pin|upi pin)\b",
        re.IGNORECASE,
    )
    _FEE_RE = re.compile(
        r"\b(?:registration fee|processing fee|verification fee|security deposit|e-?check|certified vendor)\b",
        re.IGNORECASE,
    )

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        rows = []
        for text in X:
            s = text if isinstance(text, str) else ""
            has_http = 1.0 if self._HTTP_RE.search(s) else 0.0
            url_count = float(len(self._URL_RE.findall(s)))
            has_free_email = 1.0 if self._FREE_EMAIL_RE.search(s) else 0.0
            has_urgency = 1.0 if self._URGENCY_RE.search(s) else 0.0
            has_credential = 1.0 if self._CREDENTIAL_RE.search(s) else 0.0
            has_fee = 1.0 if self._FEE_RE.search(s) else 0.0
            rows.append(
                [has_http, url_count, has_free_email, has_urgency, has_credential, has_fee]
            )
        return np.array(rows, dtype=float)
