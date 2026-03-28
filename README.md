# Monad AI Agent Marketplace MVP

Hackathon MVP for ownable, transferable, and monetizable AI agents on a Monad-compatible EVM chain.

Agents are on-chain assets. Execution stays off-chain. A user can mint and sell an agent, the next owner can price usage, and another user can pay for a single execution entitlement that the app verifies and settles on-chain.

## Repo Layout

- `contracts`: Solidity contracts and Foundry tests
- `backend`: deployment and seeding scripts
- `frontend`: Next.js marketplace UI and server routes

## What Is Implemented

- `AgentNFT` for agent ownership, metadata references, active status, versioning, maintainer, and trust counters
- `AgentMarketplace` for listings, purchases, usage pricing, one-shot entitlements, and finalization
- Foundry tests covering minting, listing, purchase flow, entitlement creation, authorization, and counter updates
- Next.js UI plus server routes for:
  - `GET /api/agents`
  - `GET /api/agents/:tokenId`
  - `POST /api/execute`
- Wallet-signature verification for execution requests
- Three demo agent archetypes:
  - Research Agent
  - Marketing Copy Agent
  - Summarizer Agent

## Requirements

- Node.js 22+
- npm 10+
- Foundry
- a local Monad-compatible RPC or Monad testnet RPC
- one funded finalizer wallet private key for server-side settlement

## Frontend Environment Variables

Copy `frontend/.env.example` to `frontend/.env.local` and set:

```env
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_APP_NAME=Monad Agent Marketplace
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_RPC_URL=https://testnet-rpc.monad.xyz
NEXT_PUBLIC_CHAIN_ID=10143
NEXT_PUBLIC_AGENT_NFT_ADDRESS=0x...
NEXT_PUBLIC_AGENT_MARKETPLACE_ADDRESS=0x...
FINALIZER_PRIVATE_KEY=0x...
AGENT_TOKEN_IDS=
EXECUTE_MESSAGE_TTL_SECONDS=600
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

Notes:
- if `OPENAI_API_KEY` is empty, execution returns deterministic demo fallback output
- `FINALIZER_PRIVATE_KEY` must correspond to the address set as marketplace finalizer
- `AGENT_TOKEN_IDS` is optional and can be used to force-include specific token IDs
- if left empty, the server discovers minted tokens from `AgentNFT.nextTokenId`

## Contract Deployment

Preferred path from this repo:

```bash
cd backend
npm install
npm run deploy:contracts
```

Required env for the deploy script:

```env
RPC_URL=https://testnet-rpc.monad.xyz
DEPLOYER_PRIVATE_KEY=0x...
FINALIZER_PRIVATE_KEY=0x...
```

The script writes deployment records to:

- `contracts/deployments/latest.json`
- `contracts/deployments/<chainId>.json`

## Seeding Demo Agents

Deploying contracts is not enough to populate the marketplace. Seed the demo agents after deployment:

```bash
cd backend
npm install
npm run seed:agents
```

This creates the three demo tokens and lists token `1` for sale.

## Local Development

### 1. Contracts

Run your local chain or point env vars at Monad testnet:

```bash
anvil
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:3000`.

## Vercel Deployment

This repo now deploys as a single Vercel project from the `frontend` directory.

Use these Vercel settings:

- Framework preset: `Next.js`
- Root Directory: `frontend`
- Install Command: `npm install`
- Build Command: `npm run build`

Set these Vercel environment variables:

```env
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_APP_NAME=Monad Agent Marketplace
NEXT_PUBLIC_SITE_URL=https://your-app.vercel.app
NEXT_PUBLIC_RPC_URL=https://testnet-rpc.monad.xyz
NEXT_PUBLIC_CHAIN_ID=10143
NEXT_PUBLIC_AGENT_NFT_ADDRESS=0x70A41763F71772f394197B9A910fDA4A487e1C53
NEXT_PUBLIC_AGENT_MARKETPLACE_ADDRESS=0xC66e2F1da54875D01d112120f884c879B345116b
FINALIZER_PRIVATE_KEY=0x...
AGENT_TOKEN_IDS=
EXECUTE_MESSAGE_TTL_SECONDS=600
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

After setting env vars:

1. Deploy the Vercel project.
2. Seed the demo agents once with `cd backend && npm run seed:agents`.
3. Redeploy Vercel if you changed env vars after the first deploy.

## Execution Flow

1. User pays `payForUsage` on-chain.
2. Frontend extracts `entitlementId` from `UsageEntitlementPurchased`.
3. User signs an execution message.
4. Frontend sends the signed payload to `/api/execute`.
5. Server verifies signature and entitlement.
6. Server runs the selected off-chain agent.
7. Server calls `finalizeUsage`.
8. Frontend refreshes counters and shows output.

Signed message fields:

- `buyerAddress`
- `tokenId`
- `entitlementId`
- `prompt`
- `timestamp`
- `chainId`

## Known Limitations

- no refunds
- no retries or queueing
- no subscription or rental model
- no royalties or protocol fees
- no indexing layer beyond direct chain reads
- no decentralized inference
- no production-grade auth or observability
- seeding is still a separate manual step
- frontend currently assumes wallet extension availability through injected providers
