from __future__ import annotations

import base64
from hashlib import sha256

from cryptography.fernet import Fernet


def derive_fernet_key(seed: str) -> bytes:
    return base64.urlsafe_b64encode(sha256(seed.encode("utf-8")).digest())


def encrypt_string(value: str, seed: str) -> str:
    fernet = Fernet(derive_fernet_key(seed))
    return fernet.encrypt(value.encode("utf-8")).decode("utf-8")


def decrypt_string(value: str, seed: str) -> str:
    fernet = Fernet(derive_fernet_key(seed))
    return fernet.decrypt(value.encode("utf-8")).decode("utf-8")
