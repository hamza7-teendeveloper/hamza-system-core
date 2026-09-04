# Security Policy

## Reporting a vulnerability

Do not open a public issue containing credentials, tokens, private data, or exploit details.

For a suspected secret leak, revoke or rotate the affected credential immediately and document the incident privately.

## Secret-handling rules

- Never commit API keys, passwords, tokens, cookies, private keys, or production credentials.
- Keep local environment files ignored by Git.
- Use least-privilege credentials and separate development from production secrets.
- Treat any credential that entered Git history as exposed until rotated.
