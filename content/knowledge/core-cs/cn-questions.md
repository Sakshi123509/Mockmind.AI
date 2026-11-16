---
category: CORE_CS
roleTag: GENERAL
topic: CN
---

## [CN] OSI and TCP/IP models: Compare the OSI model with the TCP/IP model. (easy)
Question: Compare the OSI model with the TCP/IP model.

Expected answer: The OSI model is a seven-layer reference model: Physical, Data Link, Network, Transport, Session, Presentation, and Application. The TCP/IP model is a practical networking model commonly described with Link, Internet, Transport, and Application layers, though variants use different layer groupings. OSI is useful for conceptual troubleshooting, while TCP/IP maps more directly to deployed internet protocols. The models are not protocol implementations themselves. I use them to reason about where a networking problem may occur.

Must mention:
- Seven OSI layers
- TCP/IP layer grouping
- Reference model versus protocol suite
- Troubleshooting use

Common mistakes:
- Mixing up layer order
- Claiming every protocol maps perfectly to one OSI layer

Follow-up questions:
- Which layer handles IP routing?
- Where does TCP operate?

Worked example: An Ethernet frame is Link/Data Link-related, IP is Internet/Network-related, and TCP is Transport-related.

Tags: osi, tcp-ip, network-layers


## [CN] TCP and UDP: Differentiate TCP and UDP. (easy)
Question: Differentiate TCP and UDP.

Expected answer: TCP is connection-oriented and provides reliable, ordered byte-stream delivery using acknowledgments, retransmissions, and flow and congestion control. UDP is connectionless and sends independent datagrams without guaranteeing delivery, order, or duplicate protection. TCP is useful when correctness and ordered delivery are important, while UDP is useful when low overhead or application-controlled timing is preferred. Applications using UDP may implement their own reliability when needed. Neither protocol is universally faster for every workload.

Must mention:
- Connection-oriented vs connectionless
- Reliability and ordering
- TCP flow/congestion control
- UDP datagrams and application responsibility
- Use-case trade-offs

Common mistakes:
- Calling UDP unreliable in the sense that it can never deliver data
- Assuming TCP always has lower latency

Follow-up questions:
- Why does DNS often use UDP?
- Can HTTP use UDP?

Worked example: A file transfer commonly uses TCP to ensure ordered bytes, while a real-time voice application may prefer UDP to avoid waiting for retransmission.

Tags: tcp, udp, transport-layer


## [CN] TCP handshake and teardown: Explain the TCP three-way handshake and connection teardown. (medium)
Question: Explain the TCP three-way handshake and connection teardown.

Expected answer: The three-way handshake establishes initial sequence numbers and confirms that both endpoints can send and receive. The client sends SYN, the server replies with SYN-ACK, and the client sends ACK. A normal graceful close uses FIN and ACK exchanges in both directions because TCP is full duplex. The TIME_WAIT state helps handle delayed segments and allows the final acknowledgment to be retransmitted if needed. Actual packet flows can vary with simultaneous close or reset conditions.

Must mention:
- SYN
- SYN-ACK
- ACK
- FIN-based half-close sequence
- TIME_WAIT purpose

Common mistakes:
- Describing teardown as a fixed three-packet exchange
- Confusing FIN with RST

Follow-up questions:
- What does RST do?
- Why does TIME_WAIT exist?

Worked example: Client sends SYN(seq=x), server responds SYN(seq=y, ack=x+1), and client sends ACK(ack=y+1).

Tags: tcp-handshake, syn, fin, time-wait


## [CN] Flow and congestion control: How are flow control and congestion control different in TCP? (medium)
Question: How are flow control and congestion control different in TCP?

Expected answer: Flow control protects the receiver from being overwhelmed by a sender that transmits faster than it can process data. TCP uses the receiver's advertised window to communicate how much data it can accept. Congestion control protects the network from excessive traffic and adapts the sending rate based on congestion signals. TCP congestion-control algorithms use mechanisms such as congestion windows and changes in sending behavior after loss or other signals. They solve related but different problems: receiver capacity versus network capacity.

Must mention:
- Receiver protection
- Advertised receive window
- Network congestion protection
- Congestion window
- Different constraints

Common mistakes:
- Treating receive window and congestion window as identical
- Assuming flow control prevents network congestion

Follow-up questions:
- What is slow start?
- What is the difference between rwnd and cwnd?

Worked example: If the receiver advertises a 32 KB window, the sender limits unacknowledged data according to that receive capacity as well as congestion limits.

Tags: flow-control, congestion-control, tcp


## [CN] IP addressing and subnetting: What is a subnet mask and how do you calculate a basic IPv4 subnet? (medium)
Question: What is a subnet mask and how do you calculate a basic IPv4 subnet?

Expected answer: An IPv4 address has 32 bits, and a subnet mask identifies which bits represent the network prefix. CIDR notation such as /24 means the first 24 bits are the network portion. The remaining bits identify host addresses within that subnet, with traditional subnet calculations reserving network and broadcast addresses for ordinary IPv4 subnets. I use binary boundaries or block sizes to find the network address, broadcast address, and usable host range. Special-purpose ranges and point-to-point links can have different practical rules.

Must mention:
- 32-bit IPv4
- CIDR prefix
- Network and host bits
- Network/broadcast/host range
- Special cases

Common mistakes:
- Subtracting prefix length from 32 incorrectly
- Forgetting network and broadcast addresses in typical subnet calculations

Follow-up questions:
- How many addresses are in a /26?
- What is the difference between private and public IPv4?

Worked example: For 192.168.1.10/24, the network is 192.168.1.0, broadcast is 192.168.1.255, and the traditional usable range is .1 through .254.

Tags: ip-addressing, subnetting, cidr


## [CN] Routing basics: What does a router do, and how does it choose a route? (medium)
Question: What does a router do, and how does it choose a route?

Expected answer: A router forwards packets between IP networks using a routing table. It examines the destination IP address and selects the best matching route, commonly using longest-prefix match. Routes may be learned through static configuration or routing protocols. The router decrements the IPv4 TTL or IPv6 Hop Limit as it forwards a packet, helping prevent indefinite loops. Routing decisions are separate from local-link delivery, which uses link-layer addressing.

Must mention:
- Routes between networks
- Routing table
- Longest-prefix match
- Static or dynamic routing
- TTL/Hop Limit

Common mistakes:
- Saying routers forward based only on destination MAC across the internet
- Confusing routing with DNS resolution

Follow-up questions:
- What is a default route?
- What is the difference between a router and a switch?

Worked example: A route for 10.1.2.0/24 is preferred over 10.1.0.0/16 for destination 10.1.2.8 because it is the more specific prefix.

Tags: routing, router, longest-prefix-match


## [CN] DNS: How does DNS resolution work? (easy)
Question: How does DNS resolution work?

Expected answer: DNS translates domain names into records such as IP addresses. A client may first check local caches and configured resolvers. If the resolver does not have an answer cached, it follows the DNS hierarchy by consulting root, top-level-domain, and authoritative name servers as needed. The result is cached according to its TTL. DNS can return multiple record types, including A, AAAA, CNAME, and MX.

Must mention:
- Name-to-record resolution
- Resolver and cache
- DNS hierarchy
- Authoritative answer and TTL
- Record types

Common mistakes:
- Saying DNS always contacts root servers for every query
- Treating CNAME as an IP address record

Follow-up questions:
- What is recursive versus iterative resolution?
- What is DNS TTL?

Worked example: For example.com, a resolver may return an A record containing an IPv4 address from its cache or authoritative lookup.

Tags: dns, name-resolution, records


## [CN] HTTP, HTTPS, and TLS: How does HTTPS protect communication compared with HTTP? (medium)
Question: How does HTTPS protect communication compared with HTTP?

Expected answer: HTTP defines application-level request and response semantics, but plain HTTP does not encrypt traffic. HTTPS is HTTP carried over a TLS-protected connection. TLS provides encryption in transit, integrity protection, and server authentication through certificates, with optional client authentication. The browser validates the certificate chain and hostname before trusting the connection. HTTPS does not by itself guarantee that a website is honest or that the application has no vulnerabilities.

Must mention:
- HTTP application protocol
- TLS encryption and integrity
- Certificate-based server authentication
- Hostname and chain validation
- Limits of HTTPS

Common mistakes:
- Saying HTTPS encrypts data at the application database automatically
- Assuming a valid certificate proves the site's content is trustworthy

Follow-up questions:
- What is a certificate authority?
- What is the purpose of SNI?

Worked example: When visiting an HTTPS site, the browser negotiates TLS keys before sending the HTTP request through the protected connection.

Tags: http, https, tls, certificates


## [CN] HTTP status codes: Explain the main HTTP status-code classes. (easy)
Question: Explain the main HTTP status-code classes.

Expected answer: HTTP status codes are grouped by their first digit. 1xx codes are informational, 2xx indicate success, 3xx indicate redirection, 4xx indicate a client-side request issue, and 5xx indicate a server-side failure. Common examples include 200 OK, 201 Created, 204 No Content, 301 or 302 redirects, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, and 500 Internal Server Error. The exact status should describe the outcome accurately rather than always returning 200.

Must mention:
- 1xx through 5xx classes
- Common examples
- 401 vs 403
- Accurate status semantics

Common mistakes:
- Confusing 401 and 403
- Returning 200 for application errors

Follow-up questions:
- When should an API return 202?
- What is the difference between 301 and 302?

Worked example: A successful resource creation commonly returns 201 Created, possibly with a Location header for the new resource.

Tags: http-status, status-codes, api


## [CN] Cookies and sessions: How do cookies and server-side sessions work? (medium)
Question: How do cookies and server-side sessions work?

Expected answer: A cookie is a small piece of data stored by the browser and sent with matching requests according to its domain, path, and security attributes. A session commonly stores user state on the server, while the browser holds a session identifier in a cookie. The server uses that identifier to find the session data. Secure, HttpOnly, and SameSite attributes help reduce particular risks, but session management still needs expiration, rotation, and CSRF considerations. Cookies and sessions are related but are not the same thing.

Must mention:
- Browser cookie
- Session data stored server-side
- Session identifier
- Secure/HttpOnly/SameSite
- Expiration and CSRF

Common mistakes:
- Saying all session data is stored inside the cookie
- Assuming HttpOnly alone prevents CSRF

Follow-up questions:
- What is a stateless JWT session?
- How does SameSite affect cross-site requests?

Worked example: After login, the server creates session ID abc and sets it in an HttpOnly, Secure cookie; later requests send that identifier.

Tags: cookies, sessions, web-security


## [CN] What happens when you type a URL: What happens from entering a URL to seeing a web page? (hard)
Question: What happens from entering a URL to seeing a web page?

Expected answer: The browser parses the URL and may check caches, service workers, and existing connections. It resolves the hostname through DNS if needed, establishes a transport connection, and for HTTPS negotiates TLS. It sends an HTTP request, receives a response, and parses HTML and CSS to build the DOM and CSSOM. The browser then performs layout, paint, and compositing, while JavaScript may fetch additional resources and update the page. Many steps can overlap, and caching or connection reuse can skip some work.

Must mention:
- URL parsing and caches
- DNS
- TCP or QUIC connection and TLS where applicable
- HTTP request/response
- DOM/CSSOM and rendering
- Additional resources and scripts

Common mistakes:
- Assuming every navigation performs a fresh DNS lookup and handshake
- Ignoring browser rendering after the response

Follow-up questions:
- Where does the critical rendering path fit?
- How can HTTP/2 or HTTP/3 change resource loading?

Worked example: Typing https://example.com may use a cached DNS answer and reused connection; otherwise it resolves DNS, connects securely, requests HTML, then fetches and renders assets.

Tags: url, browser, dns, tls, rendering


## [CN] NAT, ARP, and DHCP: Explain NAT, ARP, and DHCP and how they differ. (medium)
Question: Explain NAT, ARP, and DHCP and how they differ.

Expected answer: NAT translates address information between network domains, commonly allowing private IPv4 devices to share a public address through port translation. ARP resolves an IPv4 address to a link-layer MAC address on a local network segment. DHCP automatically provides network configuration such as an IP address, subnet mask, default gateway, and DNS servers. These protocols solve different problems: address translation, local address resolution, and host configuration. IPv6 uses Neighbor Discovery rather than ARP.

Must mention:
- NAT address/port translation
- ARP IPv4-to-MAC on local link
- DHCP address and network configuration
- Distinct purposes
- IPv6 Neighbor Discovery

Common mistakes:
- Saying ARP resolves public hostnames
- Confusing DHCP with DNS

Follow-up questions:
- What is the DHCP DORA sequence?
- Why is NAT not a firewall by itself?

Worked example: A laptop may receive 192.168.1.20 from DHCP, use ARP to find the gateway MAC, and have its router NAT outbound traffic to a public IP.

Tags: nat, arp, dhcp


## [CN] Firewalls and load balancers: What are the roles of firewalls and load balancers? (medium)
Question: What are the roles of firewalls and load balancers?

Expected answer: A firewall enforces traffic rules based on attributes such as addresses, ports, protocols, connection state, or application content. A load balancer distributes incoming requests across multiple backend instances to improve availability and capacity. Some devices combine these functions, but their goals are different: controlling allowed traffic versus distributing accepted traffic. Load balancers may perform health checks, TLS termination, and routing, while firewalls enforce security policy. Both need careful configuration and monitoring.

Must mention:
- Firewall traffic policy
- Load-balancer distribution
- Health checks
- TLS termination or routing may be supported
- Different primary purposes

Common mistakes:
- Assuming a load balancer is a security boundary by itself
- Assuming a firewall balances application load

Follow-up questions:
- What is a stateful firewall?
- What is the difference between L4 and L7 load balancing?

Worked example: A firewall may allow inbound TCP 443, after which a load balancer distributes HTTPS requests to healthy application servers.

Tags: firewall, load-balancer, network-security


## [CN] WebSockets: What are WebSockets and when would you use them? (medium)
Question: What are WebSockets and when would you use them?

Expected answer: WebSockets provide a persistent, bidirectional communication channel between a client and server over a single connection. They are useful when updates need to flow in both directions with low latency, such as chat, collaborative editing, or live dashboards. A connection typically begins with an HTTP upgrade handshake and then uses WebSocket frames. The application still needs authentication, authorization, heartbeats, reconnection logic, and scaling strategy. For simple one-way server updates, Server-Sent Events may be sufficient.

Must mention:
- Persistent bidirectional channel
- HTTP upgrade handshake
- Low-latency use cases
- Auth, reconnect, heartbeat, scaling
- SSE alternative

Common mistakes:
- Calling WebSockets the same as repeated polling
- Assuming the connection never drops

Follow-up questions:
- How do WebSockets differ from Server-Sent Events?
- How would you scale WebSocket connections across servers?

Worked example: A chat client opens a WebSocket and sends messages over the same connection that receives new messages from the server.

Tags: websockets, real-time, networking

