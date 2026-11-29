# Releasing FORGE

## One-time npm setup

npm publishes from GitHub Actions with **trusted publishing**: an OIDC identity that GitHub issues to the release workflow. No npm token is stored anywhere. npm can only trust a package that already exists, so the very first version is published by hand.

1. **Create an npm account** at https://www.npmjs.com/signup and turn on two-factor authentication.
2. **First publish from your machine:**
   ```bash
   git clone https://github.com/ansh44233/FORGE-ECC.git && cd FORGE-ECC
   npm ci
   npm login                      # opens the browser
   npm publish --access public    # runs typecheck, tests and build first (prepublishOnly)
   ```
   If npm says the name is taken, change `"name"` in `package.json` (for example to `@<your-npm-username>/forge`) and publish again.
3. **Trust the release workflow:** on npmjs.com open the package → **Settings** → **Trusted Publisher** → **GitHub Actions**, then enter:
   - Organization or user: `ansh44233`
   - Repository: `FORGE-ECC`
   - Workflow filename: `release.yml`
   - Environment: leave empty
   - Allow direct publishing with `npm publish`: **on**

   Run the next release within 2 days, because npm expires a trusted-publisher configuration that hasn't been used.
4. **Turn on CI publishing:** GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **Variables** → **New repository variable** `NPM_PUBLISH` = `true`.

## Every release

1. Bump `version` in `package.json` and add a CHANGELOG section.
2. Merge to `main` and wait for CI to pass.
3. Tag and push: `git tag v4.1.0 && git push origin v4.1.0`, or run the **FORGE Release** workflow manually.
4. The workflow verifies the package, creates the GitHub release with the tarball, and publishes to npm with provenance.
