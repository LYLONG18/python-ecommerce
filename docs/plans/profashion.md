# PRO FASHION rollout

Work through the tasks in order. Each row is one agent handoff. Keep the existing routes and API contracts. Preserve the source project's history locally.

| Step | Change | Acceptance check |
| --- | --- | --- |
| 1 | Set the remote to LYLONG18/python-ecommerce. | Verify both URLs, initialize development with a README and use a feature pull request for the project. |
| 2 | Create the ignored Docker environment from the example. | Verify five distinct Django keys, JWT and internal keys, and database passwords. Leave provider settings for the owner. |
| 3 | Build the two-tone wordmark, favicon, type and color palette. | Both Angular apps use the same identity and readable focus states. |
| 4 | Replace the storefront header, campaign, collection tiles, product rows and footer. | Check phone and desktop layouts, catalog links, product selection, search, bag and wishlist. |
| 5 | Apply the storefront identity to admin login, navigation, overview, charts, tables and forms. | Preserve auth, data actions and mobile navigation. |
| 6 | Add a database-backed background worker. | Verify queued jobs, bounded retries and safe handling of missing provider credentials. |
| 7 | Wire the apps, gateway, services, worker and PostgreSQL into Compose. | Validate configuration, build, start and check health without sending provider traffic. |
| 8 | Align Kubernetes with Compose and generate secrets locally. | Render the manifests, verify service names, credentials and startup dependencies, then smoke-test on a local cluster when available. |
| 9 | Run regression checks and document setup. | Build and test both apps, check worker behavior, verify Git ignores secrets and record any runtime gaps. |

## Verification record

The public repository uses a README-only starting commit on development. The project is submitted for review on a feature branch.

- Both production images built. All 7 Angular tests, 50 microservice tests and 15 legacy Django tests passed.
- All ten Compose containers started. All ten deployments in kind-profashion reported ready. Both stacks served the API through the frontend proxy.
- Chrome checks covered featured products, carousel navigation, wishlist, bag, product details, search, admin sign-in and the signed-in dashboard. The temporary staff account was removed.
- The sales chart uses labeled sample data. The example catalog has no accessories. No live payment, OAuth or provider delivery was tested.
- See [local setup and admin access](../../infrastructure/README.md) for the environment, running services and cluster.

| Preview | Desktop | Mobile |
| --- | --- | --- |
| Shop | [Storefront](previews/storefront.jpg) | [Storefront on phone](previews/storefront-mobile.jpg) |
| Admin | [Overview](previews/admin.jpg) | [Overview on phone](previews/admin-mobile.jpg) |
