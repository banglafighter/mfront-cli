# MFront starter

Run `pnpm start` here to open the app. Use `pnpm build` to check types and build into `application/starter/ui/dist`.

## Customize the application

Start in `application/starter/ui/`.

- Edit `src/features/landing/welcome-page.tsx` for the first page and `public/welcome.json` for its message.
- Register pages in `src/features/landing/landing-ur.ts`.
- Change the layout in `src/layouts/public-layout.tsx`.
- Set the title in `src/config/app-config.ts` and the port in `mfront.config.ts`.
- For a different API URL, copy `uienv/.env.example` at the project root to `uienv/.env.development` and edit it.

The root `.pnpmfile.mjs` imports the shared catalog directly from `mfront-config/catalog.mjs`. Put project overrides in the `catalog` section of `pnpm-workspace.yaml`.

On a fresh clone or after `--skip-install`, run these commands from the project root. The first installs the root dependency before pnpm loads the hook. The CLI runs both automatically during creation.

```sh
pnpm --ignore-workspace --ignore-pnpmfile install --ignore-scripts --lockfile=false
pnpm install
```

The UI package requests the `next` releases of `mfront` and `mfront-ui`. Installation requires compatible releases under those tags. Until then use `--skip-install` when creating the project.
