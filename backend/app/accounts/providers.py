"""Verify a Google or Apple identity token and return the person it names."""
import json
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass

from .identifiers import normalize_email


class ProviderError(Exception):
    pass


@dataclass(frozen=True)
class ProviderIdentity:
    subject: str
    email: str | None
    name: str


def verify(provider: str, id_token: str, client_id: str) -> ProviderIdentity:
    if provider == "google":
        return _google(id_token, client_id)
    if provider == "apple":
        return _apple(id_token, client_id)
    raise ProviderError("Choose email, a mobile number, Google, or Apple.")


def _google(id_token: str, client_id: str) -> ProviderIdentity:
    query = urllib.parse.urlencode({"id_token": id_token})
    try:
        with urllib.request.urlopen(f"https://oauth2.googleapis.com/tokeninfo?{query}", timeout=5) as response:
            payload = json.load(response)
    except (urllib.error.URLError, json.JSONDecodeError, TimeoutError) as error:
        raise ProviderError("Google sign-in could not be verified.") from error
    if payload.get("aud") != client_id or not payload.get("sub"):
        raise ProviderError("Google sign-in could not be verified.")
    if str(payload.get("email_verified")).lower() != "true":
        raise ProviderError("Use a verified Google email.")
    email = normalize_email(str(payload.get("email") or ""))
    if email is None:
        raise ProviderError("Google did not share an email.")
    return ProviderIdentity(str(payload["sub"]), email, str(payload.get("name") or "").strip())


def _apple(id_token: str, client_id: str) -> ProviderIdentity:
    try:
        import jwt
        from jwt import PyJWKClient
    except ImportError as error:
        raise ProviderError("Apple sign-in could not be verified.") from error
    try:
        signing_key = PyJWKClient("https://appleid.apple.com/auth/keys").get_signing_key_from_jwt(id_token)
        payload = jwt.decode(
            id_token,
            signing_key.key,
            algorithms=["RS256"],
            audience=client_id,
            issuer="https://appleid.apple.com",
        )
    except Exception as error:
        raise ProviderError("Apple sign-in could not be verified.") from error
    subject = str(payload.get("sub") or "")
    if not subject:
        raise ProviderError("Apple sign-in could not be verified.")
    raw_email = payload.get("email")
    email = normalize_email(str(raw_email)) if raw_email else None
    return ProviderIdentity(subject, email, "")
