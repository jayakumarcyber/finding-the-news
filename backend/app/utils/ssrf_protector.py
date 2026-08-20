import socket
import ipaddress
from urllib.parse import urlparse
from typing import Tuple

# Cloud metadata IP addresses to explicitly block
CLOUD_METADATA_IPS = {"169.254.169.254", "169.254.169.253", "100.100.100.200"}

BLOCKED_HOSTNAMES = {"localhost", "localhost.localdomain", "broadcasthost"}


def is_safe_url(url: str) -> Tuple[bool, str]:
    """
    Validates a URL against Server-Side Request Forgery (SSRF) vulnerabilities.
    Returns (True, "Safe") if valid, or (False, "Reason") if unsafe.
    """
    if not url or not isinstance(url, str):
        return False, "Invalid URL input type"

    url_str = url.strip()
    try:
        parsed = urlparse(url_str)
    except Exception:
        return False, "Malformed URL format"

    # 1. Scheme Check
    scheme = parsed.scheme.lower()
    if scheme not in ("http", "https"):
        return False, f"Forbidden URL scheme '{scheme}'. Only http and https are allowed."

    # 2. Hostname Check
    hostname = parsed.hostname
    if not hostname:
        return False, "Missing hostname in URL"

    hostname_lower = hostname.lower()
    if hostname_lower in BLOCKED_HOSTNAMES or hostname_lower.endswith(".local") or hostname_lower.endswith(".internal"):
        return False, f"Forbidden internal hostname '{hostname}'"

    # 3. IP Resolution & Network Boundary Check
    try:
        # Resolve hostname to IPv4 / IPv6 addresses
        addr_info = socket.getaddrinfo(hostname, None, socket.AF_UNSPEC, socket.SOCK_STREAM)
        if not addr_info:
            return False, f"Could not resolve hostname '{hostname}'"

        for family, _, _, _, sockaddr in addr_info:
            ip_str = sockaddr[0]
            try:
                ip_obj = ipaddress.ip_address(ip_str)

                # Check against cloud metadata IPs
                if ip_str in CLOUD_METADATA_IPS:
                    return False, f"Access to cloud metadata IP '{ip_str}' is strictly forbidden."

                # Check standard IP security properties
                if ip_obj.is_loopback:
                    return False, f"Access to loopback IP '{ip_str}' is strictly forbidden."
                if ip_obj.is_private:
                    return False, f"Access to private network IP '{ip_str}' is strictly forbidden."
                if ip_obj.is_link_local:
                    return False, f"Access to link-local IP '{ip_str}' is strictly forbidden."
                if ip_obj.is_multicast:
                    return False, f"Access to multicast IP '{ip_str}' is forbidden."
                if ip_obj.is_reserved or ip_obj.is_unspecified:
                    return False, f"Access to reserved IP '{ip_str}' is forbidden."

            except ValueError:
                return False, f"Invalid IP address format '{ip_str}'"

    except socket.gaierror:
        return False, f"DNS resolution failed for hostname '{hostname}'"
    except Exception as err:
        return False, f"Network validation error: {str(err)}"

    return True, "Safe"
