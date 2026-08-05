# ECS Demo Website

A minimal Node.js/Express website, containerized with Docker, ready to push
to GitHub and deploy on Amazon ECS.

## What's inside
```
demo-website/
├── app.js            # Express server (serves static site + /health + /api/info)
├── package.json
├── public/
│   └── index.html    # The webpage
├── Dockerfile
├── .dockerignore
└── .gitignore
```

- `GET /`        → the demo webpage
- `GET /health`  → `{"status":"ok"}` — use this as the ALB target group health check path
- `GET /api/info`→ JSON with hostname/uptime, useful to confirm which task served the request

---

## Step 1 — Push this code to GitHub

```bash
cd demo-website
git init
git add .
git commit -m "Initial demo website for ECS"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Step 2 — Pull it into your AWS environment

On any machine/Cloud9/EC2 with Docker + AWS CLI configured:

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
```

## Step 3 — Build and push the image to Amazon ECR

```bash
# 1. Create an ECR repo (one-time)
aws ecr create-repository --repository-name ecs-demo-website --region <your-region>

# 2. Authenticate Docker to ECR
aws ecr get-login-password --region <your-region> \
  | docker login --username AWS --password-stdin <account-id>.dkr.ecr.<your-region>.amazonaws.com

# 3. Build the image
docker build -t ecs-demo-website .

# 4. Tag it for ECR
docker tag ecs-demo-website:latest \
  <account-id>.dkr.ecr.<your-region>.amazonaws.com/ecs-demo-website:latest

# 5. Push it
docker push <account-id>.dkr.ecr.<your-region>.amazonaws.com/ecs-demo-website:latest
```

## Step 4 — Run it on ECS (Fargate is the easiest to start with)

1. **ECS Cluster** — create a new cluster (Fargate launch type is fine for a test).
2. **Task Definition** — create one:
   - Launch type: Fargate
   - Container image: `<account-id>.dkr.ecr.<your-region>.amazonaws.com/ecs-demo-website:latest`
   - Container port: `80`
   - CPU/Memory: 0.25 vCPU / 0.5 GB is enough for a demo
3. **Service** — create a service from that task definition:
   - Desired tasks: 1 (or more)
   - VPC: use a **public subnet**, or a private subnet with a NAT gateway
   - Security group: allow inbound TCP 80 (and 443 if you add HTTPS later) from `0.0.0.0/0` for testing
   - Attach to an **Application Load Balancer** (recommended) with:
     - Target group health check path: `/health`
     - Listener: port 80 → forward to target group

4. Once the service is running and the ALB target is healthy, open the **ALB DNS name** in a browser — you should see the demo page.

---

## Notes
- The container listens on port `80` (set via `ENV PORT=80` in the Dockerfile) — make sure your ECS task definition and security group both use port `80`.
- `/health` is a lightweight endpoint purpose-built for ALB target group health checks.
- To test locally before pushing anywhere:
  ```bash
  docker build -t ecs-demo-website .
  docker run -p 8080:80 ecs-demo-website
  # then open http://localhost:8080
  ```
