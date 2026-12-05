# Deploy the realtime server

The repository includes a Render Blueprint at `render.yaml`.

1. Sign in to Render and choose **New → Blueprint**.
2. Connect GitHub repository `abishekbaskota9-source/13-patti`.
3. Select branch `main` and confirm the Blueprint service `13-patti-realtime`.
4. Wait for deployment to finish.
5. Open the service URL plus `/health`; it should return JSON with `ok: true`.
6. Set the frontend build environment variable `VITE_WS_URL` to `wss://YOUR-RENDER-SERVICE.onrender.com/ws` and redeploy the web frontend.

Important: Render's free web service may sleep when idle. The first connection after inactivity can be delayed. The initial matchmaking server stores queue and match state in memory, so restarts clear waiting queues and active matches. This is a playable prototype, not yet a durable 24/7 production service. Reconnect, durable persistence, anti-abuse controls and load testing are still release blockers.
