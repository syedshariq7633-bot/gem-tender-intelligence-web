# Security Policy

## Scope of This Repository

This public repository contains only the **frontend web interface and synthetic demo data** for GeM Advisory Desk. It does not include backend services, API keys, credentials, or real procurement/client data.

### Zero-Credential Commitment
- Never commit `.env`, `.env.local`, API tokens, JWT secrets, or real client/tender records.
- This web client never asks for or handles GeM Seller portal credentials or OTPs.

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `1.x` (main) | Yes |

## Reporting a Vulnerability

If you discover a security issue (such as XSS, dependency vulnerability, or unsafe data handling) in this repository:

1. **Do not** open a public GitHub issue with exploit details.
2. Use GitHub's **Private Vulnerability Reporting** ("Security" tab -> "Report a vulnerability") if enabled on this repository, or contact the maintainer privately via GitHub profile channels.
3. Include:
   - A clear description of the vulnerability and affected file/route.
   - Steps to reproduce or a minimal proof of concept.
   - Potential impact and any suggested remediation.

We aim to acknowledge reports within **72 hours** and release fixes promptly upon confirmation.
