import socket
import ipaddress

from urllib.parse import urlparse


def validate_endpoint_url(url: str) -> str:

    try:
        parsed = urlparse(url)

        # Allow only HTTP and HTTPS
        if parsed.scheme not in ("http", "https"):
            raise ValueError("Only HTTP and HTTPS URLs are allowed")

        # Require a valid hostname
        hostname = parsed.hostname

        if not hostname:
            raise ValueError("Invalid URL: hostname missing")

        # Reject embedded credentials
        if parsed.username or parsed.password:
            raise ValueError("Credentials inside URLs are not allowed")

        # Reject localhost and local hostnames
        if hostname.lower() == "localhost":
            raise ValueError("Localhost URLs are not allowed")

        # Resolve hostname to IP addresses
        try:
            addresses = socket.getaddrinfo(
                hostname,
                parsed.port or (443 if parsed.scheme == "https" else 80),
                type=socket.SOCK_STREAM
            )
        except socket.gaierror:
            raise ValueError("Unable to resolve hostname")

        if not addresses:
            raise ValueError("Hostname did not resolve to an IP address")

        # Every resolved address must be globally routable
        for address in addresses:

            ip = ipaddress.ip_address(address[4][0])

            if not ip.is_global:
                raise ValueError(
                    "Private, reserved or non-public IP addresses are not allowed"
                )

        return url

    except ValueError:
        raise

    except Exception:
        raise ValueError("Invalid endpoint URL")