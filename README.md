# Pro Fashion

An ecommerce project with an Angular storefront and admin dashboard, five Django services, a notification worker, PostgreSQL and an Nginx gateway.

## Run locally

With Docker Desktop running and Node.js installed, run these commands from the repository root on a fresh checkout.

```sh
node infrastructure/docker/init-env.mjs
docker compose -f infrastructure/docker/docker-compose.yml up -d --build --wait
```

Open the [storefront](http://localhost:4200) and [admin dashboard](http://localhost:4201). See the [setup guide](infrastructure/README.md) for creating an admin account, loading sample products, configuring providers and running Kubernetes.

| Storefront | Admin dashboard |
| --- | --- |
| [Desktop](docs/plans/previews/storefront.jpg) · [Mobile](docs/plans/previews/storefront-mobile.jpg) | [Desktop](docs/plans/previews/admin.jpg) · [Mobile](docs/plans/previews/admin-mobile.jpg) |

## Development

The working branch is `development`. Follow the [contribution workflow](contribution.md) to create a feature branch from the latest `development` and open a pull request back to it. Keep local environment files and credentials out of Git.

## Project origin

This project adapts the [original ecommerce microservices project](https://github.com/sokhaimeach/ecommerce-microservices) from revision [21d63ea](https://github.com/sokhaimeach/ecommerce-microservices/commit/21d63eac90fd11ff6db53f25403792635e6ee82f).
