import asyncio
import ipaddress
import socket
import time

from urllib.parse import urlsplit

import httpx

from app.models.endpoint import Endpoint


TIMEOUT_SECONDS = 10


async def validate_public_destination(url: str):
    """
    Validate the destination before making an HTTP request.

    Reject localhost, private IPs, reserved IPs
    and non-public DNS resolutions.
    """

    parsed = urlsplit(url)

    if parsed.scheme not in ("http", "https"):
        raise ValueError("Only HTTP and HTTPS are supported")

    if not parsed.hostname:
        raise ValueError("Invalid hostname")

    if parsed.username or parsed.password:
        raise ValueError("URL credentials are not allowed")

    if parsed.port not in (None, 80, 443):
        raise ValueError("Only standard HTTP/HTTPS ports are allowed")

    hostname = parsed.hostname

    try:
        addresses = await asyncio.to_thread(
            socket.getaddrinfo,
            hostname,
            parsed.port or (443 if parsed.scheme == "https" else 80),
            0,
            socket.SOCK_STREAM
        )

    except socket.gaierror:
        raise ValueError("Unable to resolve hostname")

    if not addresses:
        raise ValueError("No IP addresses found")

    for address in addresses:

        ip = ipaddress.ip_address(address[4][0])

        if not ip.is_global:
            raise ValueError(
                "Requests to private or non-public IP addresses are blocked"
            )


async def perform_http_check(endpoint: Endpoint) -> dict:
    """
    Perform an actual HTTP health check.
    """

    start_time = time.perf_counter()

    try:

        await validate_public_destination(endpoint.url)

        timeout = httpx.Timeout(TIMEOUT_SECONDS)

        async with httpx.AsyncClient(
            timeout=timeout,
            follow_redirects=False,
            trust_env=False
        ) as client:

            async with client.stream(
                "GET",
                endpoint.url
            ) as response:

                response_time = (
                    time.perf_counter() - start_time
                ) * 1000

                status_code = response.status_code

                is_success = 200 <= status_code < 400

                error_message = None

                if not is_success:
                    error_message = (
                        f"HTTP error: {status_code}"
                    )

                return {
                    "status_code": status_code,
                    "response_time_ms": round(response_time, 2),
                    "is_success": is_success,
                    "error_message": error_message
                }

    except httpx.TimeoutException:

        error_message = "Request timed out"

    except httpx.ConnectError:

        error_message = "Connection failed"

    except httpx.RequestError as exc:

        error_message = f"Request failed: {str(exc)}"

    except ValueError as exc:

        error_message = str(exc)

    except Exception as e:
        print(f"MONITORING ERROR: {type(e).__name__}: {e}")
        error_message = f"{type(e).__name__}: {e}"
    
    response_time = (
        time.perf_counter() - start_time
    ) * 1000

    return {
        "status_code": None,
        "response_time_ms": round(response_time, 2),
        "is_success": False,
        "error_message": error_message[:500]
    }