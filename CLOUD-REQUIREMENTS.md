# Cloud Requirements — A&H Mass Rate-Quote Scalability PoC

## 0. Entra ID SSO setup — React SPA (do this first)

> **Prerequisite:** security groups (Part A) and the backend API registration `ah-api-dev`
> (Part B) must exist first — see `ah-quote-service/CLOUD-REQUIREMENTS.md` or
> `ah-policy-data-service/CLOUD-REQUIREMENTS.md`.
>
> App registrations live in the **Microsoft Entra ID tenant (Ashwamedha)**, not in any
> management group, subscription, or resource group.

### Part C — `ah-enrollment-ui-dev` (React SPA)

**C1. Register**
1. **Entra ID → App registrations → + New registration**
2. Name `ah-enrollment-ui-dev` · **Single tenant**
3. Redirect URI → platform **Single-page application (SPA)** → `http://localhost:5173`
4. **Register** → copy the **Application (client) ID**

**C2. Authentication** — the new **Authentication (Preview)** blade splits settings into 3 tabs
(or click *"switch to the old experience"* for the classic single page):

| Tab | Setting | Value |
|---|---|---|
| Redirect URI configuration | Platform / URI | **Single-page application** · `http://localhost:5173` (SPA platform = auth code + PKCE) |
| Supported accounts | Account types | **This organizational directory only** (single tenant) |
| Settings | Implicit grant → Access tokens | ☐ **unchecked** |
| Settings | Implicit grant → ID tokens | ☐ **unchecked** |
| Settings | Front-channel logout URL | empty (for now) |
| Settings | Allow public client flows | **Disabled** |
| Settings | App instance property lock | leave default |

**Certificates & secrets:** leave **empty** — a SPA can never keep a secret; PKCE replaces it.

**C3. API permissions**
1. **API permissions → + Add a permission → APIs my organization uses** → `ah-api-dev`
2. **Delegated permissions** → tick `Quote.Create`, `Quote.Read`, `Policy.Read`,
   `Policy.Write`, `Claim.Read` → **Add permissions**
3. **Grant admin consent for Ashwamedha → Yes** → every row shows green **Granted**

> If `ah-api-dev` doesn't appear in the search, its *Expose an API* step (B2) isn't done yet.

**C4. Pre-authorize the SPA on the API**
1. Open **ah-api-dev → Expose an API → + Add a client application**
2. Paste the **ah-enrollment-ui-dev client ID** → tick all scopes → **Add application**
   (users won't see a consent prompt)

### How the React app consumes it (MSAL)

```js
const msalConfig = {
  auth: {
    clientId: import.meta.env.VITE_SPA_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${import.meta.env.VITE_TENANT_ID}`,
    redirectUri: "http://localhost:5173",
  },
  cache: { cacheLocation: "sessionStorage" }, // never localStorage
};
const apiScopes = [`api://${import.meta.env.VITE_API_CLIENT_ID}/Quote.Create`];
// Call APIs with header:  Authorization: Bearer <access token>
```

### Checklist

| Check | Where | Expected |
|---|---|---|
| SPA redirect | Authentication → Redirect URI configuration | SPA · `http://localhost:5173` |
| Single tenant | Authentication → Supported accounts | this directory only |
| No implicit flow | Authentication → Settings | both boxes unchecked |
| Public client flows | Authentication → Settings | Disabled |
| No secrets | Certificates & secrets | empty |
| Consent | API permissions | all 5 scopes **Granted** |
| Pre-authorized | ah-api-dev → Expose an API → Authorized client applications | SPA client ID listed |

### Values to record (not secrets)

```text
VITE_TENANT_ID      = <Directory (tenant) ID>
VITE_SPA_CLIENT_ID  = <ah-enrollment-ui-dev client ID>
VITE_API_CLIENT_ID  = <ah-api-dev client ID>
```

---

Shared Azure platform blueprint for all four repos:
`ah-enrollment-ui` · `ah-quote-service` · `ah-policy-data-service` · `ah-db-migrations`.

This document is copied identically into every repo so each service ships with the same
platform contract.

---

## Cloud resource map (animated)

![Azure cloud resource map with live request flow](docs/cloud-resources.svg)

> Open the SVG for the live loop: the **gold packet** follows a user request
> (User → Front Door/WAF → API Management → AKS pods → Redis → PostgreSQL), and the
> **blue packet** is the Entra ID token validated at API Management before any pod is reached.

## Every resource, animated

![Per-resource animated gallery](docs/cloud-resources-gallery.svg)

> One animated tile per cloud resource we create — AKS autoscaling, Redis cache-hit gauge,
> PostgreSQL shard replication, Entra group→role mapping, API Management JWT check,
> Front Door/WAF allow-vs-block, Key Vault secret delivery, ACR image push, and live
> Azure Monitor telemetry.

---

## 1. Business context

During **Annual Open Enrollment (Q4)**, brokers upload 50,000+ employee census files at once.
Traffic spikes from **~50 rps to 15,000+ rps within minutes**. The platform must scale out,
preserve in-progress quotes, and keep the database write path free.

---

## 2. Management-group hierarchy (Contoso)

```mermaid
flowchart TD
    ROOT[Tenant Root Group] --> CONTOSO[Contoso]
    CONTOSO --> PLATFORM[Platform]
    CONTOSO --> LZ[Landing Zones]
    CONTOSO --> DECOM[Decommissioned]
    CONTOSO --> SANDBOX[Sandbox]

    PLATFORM --> P_ID[Identity sub]
    PLATFORM --> P_MGMT[Management sub]
    PLATFORM --> P_CONN[Connectivity sub]

    LZ --> CORP[Corp]
    LZ --> ONLINE[Online]
    ONLINE --> SUB_PROD[sub: ah-prod]
    ONLINE --> SUB_NONPROD[sub: ah-nonprod]
```

**Where to create this project:** under `Contoso → Landing Zones → Online`
(internet-facing workload).

---

## 3. Subscriptions & resource groups

| Subscription | Purpose | Resource groups |
|---|---|---|
| `sub-ah-nonprod` | dev / test / staging | `rg-ah-dev`, `rg-ah-test`, `rg-ah-stg` |
| `sub-ah-prod` | production | `rg-ah-prod-app`, `rg-ah-prod-data`, `rg-ah-prod-network`, `rg-ah-prod-shared` |

> **Subscription** = isolation + quota + billing boundary.
> **Resource group** = lifecycle boundary (created/deleted together).

---

## 4. Single Sign-On (Microsoft Entra ID)

```mermaid
flowchart LR
    USER[Employee / Broker] -->|OIDC auth code + PKCE| ENTRA[Microsoft Entra ID\nOIDC / SAML · Conditional Access · MFA]
    ENTRA -->|id_token + access_token| UI[ah-enrollment-ui]
    UI -->|Bearer JWT| APIM[Azure API Management]
    APIM -->|validate-jwt| Q[ah-quote-service]
    APIM --> D[ah-policy-data-service]
    Q & D -->|Managed Identity| KV[Key Vault]
    Q & D -->|Managed Identity| REDIS[(Azure Cache for Redis)]
```

- **Human sign-in:** Entra ID, **OIDC (auth code + PKCE)** for the SPA, **Conditional Access +
  MFA**, **B2B** for external brokers (or **Entra External ID** for consumer scale).
- **Service-to-service:** **Managed Identities** — no secrets in code; DB creds pulled from
  **Key Vault**.
- **API edge:** **Azure API Management** `validate-jwt`, scope enforcement before any pod.
- **RBAC:** group-based app roles — `Employee`, `Broker`, `Underwriter`, `HR-Admin`.

---

## 5. Cloud resources to create

| Layer | Azure resource |
|---|---|
| Compute | **AKS** (one cluster per env); node pools for UI / quote / data |
| Identity / SSO | **Microsoft Entra ID**, App Registrations, **Managed Identities**, Conditional Access |
| API edge | **Azure API Management**, **Application Gateway + WAF** / Front Door |
| Cache + session | **Azure Cache for Redis** (Premium, clustered) |
| Database | **Azure Database for PostgreSQL – Flexible Server** (primary + read replicas, sharded) |
| Secrets | **Azure Key Vault** |
| Networking | **VNet**, private endpoints, hub-spoke via Connectivity sub |
| Registry | **Azure Container Registry (ACR)** |
| Observability | **Azure Monitor + Log Analytics + Application Insights** |
| CI/CD | **GitHub Actions / Azure DevOps** → ACR → AKS |
| Governance | **Azure Policy**, management-group-scoped **RBAC**, **Microsoft Defender for Cloud** |

---

## 6. Per-repo cloud mapping

| Repo | Primary Azure resources | Scaling mechanism |
|---|---|---|
| `ah-enrollment-ui` | AKS (stateless UI pods), Front Door/App Gateway, Entra ID | HPA 2→N pods, no sticky sessions |
| `ah-quote-service` | AKS, Azure Cache for Redis | HPA 2→20 pods, read-aside cache |
| `ah-policy-data-service` | AKS, PostgreSQL Flexible Server (replicas + shards), Key Vault | Read-replica routing + write sharding |
| `ah-db-migrations` | PostgreSQL Flexible Server (sharded primaries + replicas) | Versioned migrations per shard |

---

## 7. Non-functional requirements

| Area | Target |
|---|---|
| Peak throughput | 15,000+ rps sustained during Open Enrollment |
| Quote latency | < 15 ms (cache hit), < 150 ms (cache miss) |
| Availability | 99.95% (multi-zone AKS + zone-redundant data tier) |
| Session durability | `session:{quoteId}` in Redis, 30-min TTL, survives pod loss |
| Secrets | Zero secrets in code — Managed Identity + Key Vault only |
| Network | Private endpoints for data + cache; public ingress only via WAF |
| Observability | Distributed tracing (App Insights), centralized logs (Log Analytics) |

---

## 8. User Management (UM) & group-based RBAC

A scalable, **dynamic** User Management module where privileges are driven entirely by
**Microsoft Entra ID security-group membership** — no privilege logic hard-coded in the app.

### App Registrations required

| App Registration | Type | Responsibility |
|---|---|---|
| `ah-enrollment-ui` (SPA) | Public client (SPA) | OIDC auth code + PKCE login; requests API scopes |
| `ah-api` (UM / backend) | Web API | **Exposes scopes** (`UM.Read`, `UM.Manage`) and defines **App Roles** (`User`, `Admin`); validates tokens |

> Service-to-service calls (pods → DB / cache / Key Vault) use **Managed Identities**, not app
> registrations or secrets.

### Entra security groups → app roles

| Entra security group | App role (claim) | Privileges in UM |
|---|---|---|
| `grp-ah-users` | `User` | Self-service: view own profile, enrollments, quotes |
| `grp-ah-admins` | `Admin` | Full UM: list/search users, assign roles, disable accounts, view audit log |

- Map each group to its app role under **Enterprise Application → Users and groups**, and emit
  it via the **App Roles** / **groups** token claim.
- Make it *dynamic* with **Entra dynamic membership rules** (attribute-driven), so adding a user
  to `grp-ah-admins` instantly grants admin — zero code or redeploy.

### End-to-end RBAC flow

```mermaid
flowchart LR
    U[User] -->|login| ENTRA[Entra ID]
    ENTRA -->|JWT with roles claim\nUser or Admin| UI[ah-enrollment-ui]
    UI -->|Bearer JWT| APIM[API Management\nvalidate-jwt: audience + scope]
    APIM --> UM[UM API ah-api]
    UM -->|hasRole Admin| ADMINEP[/admin endpoints: manage users, assign roles/]
    UM -->|hasRole User| USEREP[/self-service endpoints/]
    UM -->|Managed Identity| KV[Key Vault]
    UM -->|Managed Identity| DB[(PostgreSQL)]
```

### Per-API enforcement (reference)

```java
// Admin-only: manage users / assign roles
@PreAuthorize("hasRole('Admin')")
@PostMapping("/api/um/users/{id}/roles")
public void assignRole(@PathVariable String id, @RequestBody RoleChange c) { ... }

// Any authenticated user: own profile
@PreAuthorize("hasAnyRole('User','Admin')")
@GetMapping("/api/um/me")
public UserProfile me(Authentication auth) { ... }
```

- **APIM** rejects tokens with a wrong/absent audience or scope before reaching a pod.
- The **UM API** enforces the `roles` claim per endpoint; an `Admin` endpoint returns **403** for
  a `User` token.
- RBAC scales horizontally with the stateless pods — the token is self-contained, so any pod
  authorizes any request without a central session lookup.

### Extra cloud resources for UM

| Need | Azure resource |
|---|---|
| Groups, app roles, dynamic membership | **Microsoft Entra ID** (`grp-ah-users`, `grp-ah-admins`) |
| Token validation at the edge | **Azure API Management** (`validate-jwt`) |
| UM data (user profiles, role-assignment audit) | **PostgreSQL** table `um_user`, `um_role_audit` (in `ah-db-migrations`) |
| Secrets / signing config | **Key Vault** via Managed Identity |
