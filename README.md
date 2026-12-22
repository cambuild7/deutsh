# Deutsch

[Open Deutsch](https://deutsch-sprachstudio.vercel.app) · [Source](https://github.com/cambuild7/deutsh)

A personal German tutor for an English-speaking learner. The starting estimate is A0. The 24 guided units span A1–B2. These are selected conversation topics, not an accredited course or an exam. Progress reflects the tasks you have practised.

## Your first session

1. On Today, choose 15, 30, 45 or 60 minutes. These are suggested study budgets. You can finish early or use **More practice**. The app only counts time while practising in the foreground, with an inactivity cutoff.
2. Start the session. Speak before revealing each card. Mark **Again** if you needed the answer. Complete the replies, then listen without reading the transcript.
3. In Conversation tap the microphone, check the transcript and send it, or type a reply. **Explain** and **Translate** keep you in the conversation. In guided mode, try the example response and then substitute your own details. Guided dialogues use fixed prompts, recognise a few common errors and leave unfamiliar answers ungraded.
4. For the AI tutor, open the profile icon at the top right. Paste your own private key from the separately provided file into **Tutor access key**, then select **Sign in**. Use only the official domain above or your own trusted build. Keep the file in a password manager. The site signs a timestamp in the browser. The private key is never sent to the server. Sign-in grants AI access for 30 days on this browser. Sign out on a shared computer.
5. Choose interests in Profile and playback speed, autoplay and appearance in Settings. Immersion moves more time to conversation and hides automatic translations. Lessons lets you put a different topic on Today. To return to adaptive selection, open a lesson and select **Resume adaptive lessons**.
6. Every week, use the assessment in Progress. Open individual mistakes to practise the correction. Weekly scores compare with the previous week when possible.

## Data, costs and limits

Progress belongs to one browser profile and origin. There is no cloud database or automatic multi-device sync. Other users of the same browser profile can see local progress. Signing out only clears AI access. Avoid private browsing, clearing site data and editing on two tabs simultaneously. **Profile → Back up or restore progress** exports an AES-GCM encrypted file. Choose a separate passphrase of at least 10 characters and keep it safe. Restoring replaces the local profile after confirmation.

There is no subscription, payment integration, paid AI route or paid storage. Expected incremental cost for personal use is $0 within the included Vercel allowances. The app uses a single free model, `nvidia/nemotron-3.5-lightning-free`, via AI Gateway and project OIDC. It checks the published input and output prices, cached for up to one hour, and falls back to guided mode if either is nonzero, the model is unavailable, or the response fails validation. The authenticated handler caps input, output and calls per warm server instance. In-memory rate limits reset on cold starts. The hosting provider controls quotas, pricing and availability. Do not enable paid overages or automatic credit purchases. Check actual usage in the Vercel project dashboard and AI Gateway logs. Progress only counts successful AI responses.

AI mode sends up to ten recent messages, selected lesson information and up to three difficult phrases to the provider. It may retain inputs and outputs for model improvement. Use fictional names and details. Feedback can be wrong. The tutor never needs financial records, confidential research, passwords or real identities.

Core audio uses 216 pre-rendered German clips. Dynamic speech and regional accents need matching device voices. Browser recognition may use a remote service. It reports a transcript and the app compares words or provides text feedback. It cannot diagnose articulation or certify pronunciation. On unsupported devices, use text entry, written dialogues and the transcript option. Microphone time includes pauses during recognition. A current browser with Web Crypto Ed25519 support and HTTPS or localhost is required for AI sign-in.

## Maintain the app

Use Node.js 24 and npm. From the repository root run the following commands.

```sh
npm ci
npm run check
npm run lint
npm test
npm run build
npm start
```

For hot reload use `npm run dev`. For the browser suite install the Playwright Chromium browser with `npx playwright install chromium`, then run `npm run e2e` against the running build. Set `CHROMIUM_PATH` to an existing Chromium executable if preferred. The suite defaults to localhost port 3000. Use `BASE_URL` to target the trusted production domain. Set `OWNER_FILE` to a path outside the checkout to run authenticated tests. Set `LIVE_AI=1` as well to test a real AI correction. The microphone test uses a simulated recogniser. No production secret belongs in a commit, deployment payload or test log.

The site was deployed by uploading the tracked application files to the **deutsch-sprachstudio** Vercel project. Pushing to GitHub alone does not deploy a new build. To release a tested commit, sign in with the Vercel CLI, run `vercel link` to select the existing project and then `vercel deploy --prod`. Leave OIDC enabled. Local development defaults to guided mode. The optional AI_GATEWAY_API_KEY belongs only in an ignored local environment file. No API key is required on Vercel.

To rotate owner access, move the old private file to a safe location outside the checkout, run `node scripts/owner.mjs` in the project root and secure the generated file in the parent directory. Commit only the new public key in `lib/owner.json`, retest and redeploy. This revokes old sessions on the updated site. Revoke or protect older deployments separately if a key was compromised.

## Extend the course

- Append a tuple to `lib/curriculum.ts`. Each unit has an interest, CEFR band, grammar explanation, noun and three bilingual exchanges. Enclose one retrieval target per reply in braces. Keep existing units and turns in order to preserve review IDs.
- Follow [the audio guide](AUDIO.md) to regenerate the German clips. Validate translations, articles, plurals and natural usage with a proficient German speaker before publishing additions.
- `lib/learning.ts` schedules cards with FSRS at 90% desired retention. Time comes from foreground activity. Mastery averages recent review, grammar, listening and assessed conversation results, with half weight for a single attempt in each skill. An 80% score across five units in a band advances the practice estimate. Completing a session alone gives no credit.
- `lib/storage.ts` defines the portable backup schema. Migrate existing records and backups when changing it. `lib/tutor.ts` handles deterministic coaching and validates free-model responses. The API routes enforce access and never execute model output.
