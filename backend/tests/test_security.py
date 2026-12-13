import pytest
from app.security import hash_password, verify_password, create_access_token, decode_access_token


def test_argon2_password_hash_is_not_plaintext():
    encoded = hash_password("A-very-strong-demo-password")
    assert encoded != "A-very-strong-demo-password"
    assert encoded.startswith("$argon2")
    assert verify_password("A-very-strong-demo-password", encoded)
    assert not verify_password("wrong-password", encoded)


def test_password_minimum_length():
    with pytest.raises(ValueError):
        hash_password("short")


def test_access_token_contains_role_and_validates():
    token = create_access_token("owner", "superadmin")
    payload = decode_access_token(token)
    assert payload["sub"] == "owner"
    assert payload["role"] == "superadmin"
