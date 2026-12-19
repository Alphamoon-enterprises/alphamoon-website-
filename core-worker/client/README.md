# Alphamoon Core client

Import `createAlphamoonCore` in any Cloudflare Pages project after the shared Worker is deployed:

```js
import { createAlphamoonCore } from "./alphamoon-core.js";

const core = createAlphamoonCore({
  baseUrl: "https://YOUR-CORE-WORKER-HOST"
});

const { items } = await core.records.list();
await core.records.add("Review the new landing page");
```

Browser requests use Access cookies (`credentials: "include"`). The calling Pages origin must be listed in the Worker `ALLOWED_ORIGINS`, and the user must be allowed by the Cloudflare Access application protecting the Worker. Do not put secrets or service tokens in browser code.
