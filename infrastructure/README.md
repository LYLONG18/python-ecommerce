# Pro Fashion local development

Run commands from the repository root. The two stacks use separate databases. Each has a storefront, admin app, Nginx gateway, PostgreSQL, five Django services and one notification worker. These are development deployments using Django's development server.

## Docker Compose

The current checkout already has an ignored `infrastructure/docker/.env`. On a fresh checkout run `node infrastructure/docker/init-env.mjs` once. It refuses to overwrite an existing file. Keep the file with the database volume. PostgreSQL reads initial passwords only when it creates an empty volume.

```powershell
$compose = 'infrastructure/docker/docker-compose.yml'
docker compose -f $compose up -d --build --wait
docker compose -f $compose ps
```

Open [the storefront](http://localhost:4200) or [admin](http://localhost:4201). The [gateway health endpoint](http://localhost/health/) is on port 80. Django services use loopback ports 8001–8005 and PostgreSQL uses 5433 by default.

Create your own staff login interactively. Django prompts for email, username and password. The admin sign-in screen takes the email and password.

```powershell
docker compose -f infrastructure/docker/docker-compose.yml exec user-service python manage.py createsuperuser
```

For a **fresh database only**, these optional commands load the example catalog and shipping options. They overwrite matching inventory and rates. This workspace has already been seeded. The example has no accessory products.

```powershell
docker compose -f $compose exec product-service python manage.py seed_catalog
docker compose -f $compose exec order-service python manage.py seed_shipping
```

Run `docker compose -f $compose down` to stop the stack and preserve the database.

## Provider settings and worker

Edit `infrastructure/docker/.env` locally. Keep secrets out of source control. Use plain unquoted KEY=value lines for compatibility with Kustomize.

- Configure Bakong account, merchant details, URL and token yourself. Cash on delivery is selected when the public account ID is empty. The existing payment flow includes simulation code. Verify the actual payment integration separately before accepting real payments.
- Set your own Google OAuth client ID and secret. Register the correct callback URL for your environment.
- Rebuild with `docker compose -f $compose up -d --build --wait` after changing settings. Only the public Google client ID, Bakong account ID and merchant name enter the browser build. The frontend reads these during its Docker build.
- The worker reads pending rows from the notification database. It sends Telegram jobs to their specified chat using the bot token. The existing order confirmation client creates email jobs by default. Configure SMTP to deliver them. Jobs with unconfigured channels stay pending and will become eligible once the provider is configured.
- Delivery is at least once. Jobs are locked during delivery and retried after one minute, for up to three attempts. Inspect `docker compose -f $compose logs notification-worker` for channel status. Use test data locally.

## Local Kubernetes

The running cluster is named `profashion`. Its kubeconfig is separate from the default context. In PowerShell use the following commands.

```powershell
$env:KUBECONFIG = Join-Path $env:TEMP 'profashion.kubeconfig'
$kind = Join-Path $env:TEMP 'profashion-kind.exe'
$ns = 'ecommerce-microservices'
kubectl config current-context
kubectl -n $ns get pods
kubectl -n $ns port-forward service/web 5200:80
```

While forwarding, open [the Kubernetes storefront](http://localhost:5200). In another terminal use the same kubeconfig and namespace with `kubectl -n $ns port-forward service/admin 5201:80`. To create a separate cluster admin login run `kubectl -n $ns exec -it deployment/user-service -- python manage.py createsuperuser`. The optional Ingress requires a controller and local DNS. Port forwarding works without either.

### Create or update a local cluster

Use Docker Desktop, kubectl and kind. If the temporary executable is gone, set `$kind` to your installed kind binary. If only the temporary kubeconfig is missing, run `& $kind export kubeconfig --name profashion --kubeconfig $env:KUBECONFIG`.

```powershell
# Only for a new cluster
& $kind create cluster --name profashion --kubeconfig $env:KUBECONFIG

# After building images with Compose
& $kind load docker-image --name profashion profashion/user-service:local profashion/product-service:local profashion/order-service:local profashion/payment-service:local profashion/notification-service:local profashion/gateway:local profashion/web:local profashion/admin:local
if ((kubectl config current-context) -ne 'kind-profashion') { throw 'Unexpected cluster' }
kubectl apply -k infrastructure
kubectl -n $ns rollout status deployment --timeout=180s
```

Kustomize generates the Secret from the ignored Docker environment and the database initialization ConfigMap from the SQL file. Rendered manifests contain credentials. Keep them out of logs and Git. The cluster pulls its own PostgreSQL image. After reloading images under the same tag, restart the changed deployments, for example `kubectl -n $ns rollout restart deployment/web`.

For a new database only, seed with `kubectl -n $ns exec deployment/product-service -- python manage.py seed_catalog` and `kubectl -n $ns exec deployment/order-service -- python manage.py seed_shipping`.

See the [ordered agent plan](../docs/plans/profashion.md) for the rollout and verification checklist.
