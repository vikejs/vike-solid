## [0.8.11](https://github.com/vikejs/vike-solid/compare/vike-solid@0.8.10...vike-solid@0.8.11) (2026-12-09)


### Bug Fixes

* pass the CSP nonce to Solid's inline scripts ([#267](https://github.com/vikejs/vike-solid/issues/267)) ([6f5ee20](https://github.com/vikejs/vike-solid/commit/6f5ee2099de196a879919999cecd01b3c4aa213d))



## [0.8.10](https://github.com/vikejs/vike-solid/compare/vike-solid@0.8.9...vike-solid@0.8.10) (2026-12-09)


### Bug Fixes

* render `<meta charset>` before the assets Vike injects ([#264](https://github.com/vikejs/vike-solid/issues/264)) ([5f872ef](https://github.com/vikejs/vike-solid/commit/5f872ef5f67c9f7850af91aa63d71e9e40316469))


### MINOR BREAKING CHANGES

> [!NOTE]
> We recommend ignoring `MINOR BREAKING CHANGES` unless this version breaks your app, see [Vike Versioning](https://vike.dev/versioning).

* Update Vike to `0.5.0` or above.



## [0.8.9](https://github.com/vikejs/vike-solid/compare/vike-solid@0.8.8...vike-solid@0.8.9) (2026-12-03)


### Bug Fixes

* scope `getPageContext()` in `+onAfterRenderClient` to its synchronous code (vikejs/vike[#3759](https://github.com/vikejs/vike-solid/issues/3759)) ([#254](https://github.com/vikejs/vike-solid/issues/254)) ([3bd6675](https://github.com/vikejs/vike-solid/commit/3bd667525b90202881b93b2f8d6b3a5d0118e3b3))


### MINOR BREAKING CHANGES

> [!NOTE]
> We recommend ignoring `MINOR BREAKING CHANGES` unless this version breaks your app, see [Vike Versioning](https://vike.dev/versioning).

* Update Vike to `0.4.271` or above.



## [0.8.8](https://github.com/vikejs/vike-solid/compare/vike-solid@0.8.7...vike-solid@0.8.8) (2026-10-19)


### Bug Fixes

* escape HTML attribute values set by +htmlAttributes, +bodyAttributes, +rootAttributes and +lang ([#253](https://github.com/vikejs/vike-solid/issues/253)) ([da5619d](https://github.com/vikejs/vike-solid/commit/da5619d5c8683e4a10e8e69e32595f51d298de38))



## [0.8.7](https://github.com/vikejs/vike-solid/compare/vike-solid@0.8.6...vike-solid@0.8.7) (2026-09-25)


### Bug Fixes

* update the description tags upon client-side navigation (vikejs/vike[#3524](https://github.com/vikejs/vike-solid/issues/3524)) ([#252](https://github.com/vikejs/vike-solid/issues/252)) ([0d09cc5](https://github.com/vikejs/vike-solid/commit/0d09cc5082491edc1a9b02353cc0c8889c3b0b87))


### MINOR BREAKING CHANGES

> [!NOTE]
> We recommend ignoring `MINOR BREAKING CHANGES` unless this version breaks your app, see [Vike Versioning](https://vike.dev/versioning).

* +description is loaded on the client-side and rendered upon client-side navigation



## [0.8.6](https://github.com/vikejs/vike-solid/compare/vike-solid@0.8.5...vike-solid@0.8.6) (2026-09-25)


### Bug Fixes

* let useConfig() inside UI components take precedence upon client-side navigation (vikejs/vike[#3525](https://github.com/vikejs/vike-solid/issues/3525)) ([#251](https://github.com/vikejs/vike-solid/issues/251)) ([ee5e9fe](https://github.com/vikejs/vike-solid/commit/ee5e9febfce376a3ffa9366135a9c8353494429f))



## [0.8.5](https://github.com/vikejs/vike-solid/compare/vike-solid@0.8.4...vike-solid@0.8.5) (2026-09-19)


### Bug Fixes

* let the app's htmlAttributes/bodyAttributes take precedence over the ones set by Vike extensions ([#249](https://github.com/vikejs/vike-solid/issues/249)) ([f2049db](https://github.com/vikejs/vike-solid/commit/f2049db5948e85ff709fea36b71df8e7bfb95016))


### Features

* new setting +rootAttributes ([#250](https://github.com/vikejs/vike-solid/issues/250)) ([48339fc](https://github.com/vikejs/vike-solid/commit/48339fcd4e2acc85507c5da730f38ca779f7b5c0))



## [0.8.4](https://github.com/vikejs/vike-solid/compare/vike-solid@0.8.3...vike-solid@0.8.4) (2026-08-14)


### Bug Fixes

* further escape JS expressions ([#248](https://github.com/vikejs/vike-solid/issues/248)) ([1fe4f4e](https://github.com/vikejs/vike-solid/commit/1fe4f4e2245ad2f1b6b6320078b1c3683e1f8ea9))



## [0.8.3](https://github.com/vikejs/vike-solid/compare/vike-solid@0.8.2...vike-solid@0.8.3) (2026-06-26)


### Bug Fixes

* improve npm landing page ([7ffd86c](https://github.com/vikejs/vike-solid/commit/7ffd86c20119681530aa8f281eeefb5f1b151087))
* preserve client-side useConfig() settings in server-side pageContext (vikejs/vike-vue[#233](https://github.com/vikejs/vike-solid/issues/233)) ([#243](https://github.com/vikejs/vike-solid/issues/243)) ([fbc502c](https://github.com/vikejs/vike-solid/commit/fbc502c8d3af4597b949bedae5e225d1da858089))



## [0.8.2](https://github.com/vikejs/vike-solid/compare/vike-solid@0.8.1...vike-solid@0.8.2) (2026-03-30)


### Bug Fixes

* type of usePageContext ([#227](https://github.com/vikejs/vike-solid/issues/227)) ([93ea4cc](https://github.com/vikejs/vike-solid/commit/93ea4cc7556588d5a9fdda071146fb807f956d0d))



## [0.8.1](https://github.com/vikejs/vike-solid/compare/vike-solid@0.8.0...vike-solid@0.8.1) (2026-02-03)


### Bug Fixes

* fix support for Cloudflare Workers (fix photon-js/photon[#64](https://github.com/vikejs/vike-solid/issues/64)) ([dfd6cf9](https://github.com/vikejs/vike-solid/commit/dfd6cf9a5803abdaff598209f6b08f32e69effe3))



# [0.8.0](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.20...vike-solid@0.8.0) (2026-01-27)


### Bug Fixes

* set `vite-plugin-solid` as `peerDependency` ([d7ace38](https://github.com/vikejs/vike-solid/commit/d7ace38edebb4707635f40cf62576f9e585432be))
* upgrade dependencies ([2a52cf6](https://github.com/vikejs/vike-solid/commit/2a52cf64c3019ab87722b68c1f0212a14e9e9808))


### BREAKING CHANGES

* Add `vite-plugin-solid` to `devDependencies`:

   ```shell
   npm install -D vite-plugin-solid
   ```



## [0.7.20](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.19...vike-solid@0.7.20) (2026-01-25)


### Bug Fixes

* add clientOnly() deprecation warning ([#211](https://github.com/vikejs/vike-solid/issues/211)) ([d233336](https://github.com/vikejs/vike-solid/commit/d233336e211ba44dae6972231be867e2607745f9))



## [0.7.19](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.18...vike-solid@0.7.19) (2026-01-14)


### Bug Fixes

* ensure Head in always an Array ([100aa13](https://github.com/vikejs/vike-solid/commit/100aa131cc5323a547e8e97c62c96b8c09c3768a))



## [0.7.18](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.17...vike-solid@0.7.18) (2025-12-23)


### Bug Fixes

* fix avoid vite type mismatch ([1b4f472](https://github.com/vikejs/vike-solid/commit/1b4f47281bd53b8646369cd2d1592173a7f1b2ec))



## [0.7.17](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.16...vike-solid@0.7.17) (2025-12-23)


### Bug Fixes

* furhter avoid vite type mismatch ([9d6af08](https://github.com/vikejs/vike-solid/commit/9d6af087a8e3284a68e3cb3e16bf544584dcf57c))



## [0.7.16](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.15...vike-solid@0.7.16) (2025-12-23)


### Bug Fixes

* avoid Vite type mismatch ([757e473](https://github.com/vikejs/vike-solid/commit/757e473ca32e2858ea72923730d7ad143d265274))



## [0.7.15](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.14...vike-solid@0.7.15) (2025-12-22)


### Features

* <ClientOnly> & `useHydrated()` ([#202](https://github.com/vikejs/vike-solid/issues/202)) ([9f1ee82](https://github.com/vikejs/vike-solid/commit/9f1ee8227e7f5a3a913d01291b5643324843f5b2))



## [0.7.14](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.13...vike-solid@0.7.14) (2025-12-15)


### Bug Fixes

* ensure getPageContext() doesn't use async hooks ([37db49e](https://github.com/vikejs/vike-solid/commit/37db49e1d4a6c6ca90a8789401912a0c564ba444))



## [0.7.13](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.12...vike-solid@0.7.13) (2025-09-11)

### Bug Fixes

* fix: add solid-js/web to ssr.optimizeDeps (cloudflare compat) ([31cccd0](https://github.com/vikejs/vike-solid/commit/31cccd0c7909c25ec5c57025565aeb50b8becac8))


## [0.7.12](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.11...vike-solid@0.7.12) (2025-07-29)


### Bug Fixes

* vite-plugin-solid@^2.11.8 ([be81863](https://github.com/vikejs/vike-solid/commit/be81863271572c26eaabfd6e92c69f285ae641e3))



## [0.7.11](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.10...vike-solid@0.7.11) (2025-05-29)


### Features

* +stream.enable ([04ed852](https://github.com/vikejs/vike-solid/commit/04ed852f8227ddeaaf23b81ff8a5b5eced5fa266))



## [0.7.10](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.9...vike-solid@0.7.10) (2025-05-17)


### Bug Fixes

* fix providePageContext usage ([b15c6d2](https://github.com/vikejs/vike-solid/commit/b15c6d292312f047a0f3cb350b393e4728677d23))



## [0.7.9](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.8...vike-solid@0.7.9) (2025-03-10)


### Bug Fixes

* **deps:** update all non-major dependencies ([0b8857f](https://github.com/vikejs/vike-solid/commit/0b8857fa930f706f87dff76d605f4a22969659ac))
* Removed early return for useConfig so applyHead can be set on ssr=false. (Fixes [#156](https://github.com/vikejs/vike-solid/issues/156)) ([3b488af](https://github.com/vikejs/vike-solid/commit/3b488af7e0b9d4b3574973f77047ef748138e037))



## [0.7.8](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.7...vike-solid@0.7.8) (2024-12-19)


### Bug Fixes

* Nested layouts infinite recursive call. ([938c6a9](https://github.com/vikejs/vike-solid/commit/938c6a9ee094cb4c32fab477aa6b66f758042b1e))
* state persistence across new layout navigations. ([269d60c](https://github.com/vikejs/vike-solid/commit/269d60c32b8b05d9ef49a43d41792e17cff4022f))



## [0.7.7](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.6...vike-solid@0.7.7) (2024-12-10)


### Bug Fixes

* improve stream setting type ([33873c5](https://github.com/vikejs/vike-solid/commit/33873c559964ecff0b38999bbe181506196b2b5a))
* simplify JSDocs for stream setting ([e68e8e4](https://github.com/vikejs/vike-solid/commit/e68e8e4dd859af74ce36c25ca1aed87169030ce2))


### Features

* upgrade clientOnly helper ([d739a23](https://github.com/vikejs/vike-solid/commit/d739a23d110b174b174d232f2306e3871b871b92))



## [0.7.6](https://github.com/vikejs/vike-solid/compare/vike-solid@0.7.5...vike-solid@0.7.6) (2024-09-29)



## 0.7.5 (2024-09-10)


### Bug Fixes

* properly export config (vikejs/vike-vue[#194](https://github.com/vikejs/vike-solid/issues/194)) ([604d1eb](https://github.com/vikejs/vike-solid/commit/604d1eb95eaf7eaad2477333bd6ad5b3e3d3e1d4))
* return undefined instead of throw error upon missing pageContext (fix vikejs/vike-react[#147](https://github.com/vikejs/vike-solid/issues/147)) ([d9d37e0](https://github.com/vikejs/vike-solid/commit/d9d37e02ec94781663785283ba18d2abe6521336))
* **useConfig:** add support for `useConfig()` with HTML streaming ([72b20ec](https://github.com/vikejs/vike-solid/commit/72b20ec699ee6dd53dc0ba4333bc3bc614f18795))
* add support for checking crawlers/bots and integrate `renderToStringAsync()` ([711742c](https://github.com/vikejs/vike-solid/commit/711742cae563fc888b064b8377a4c6a84d0b042d))



## [0.7.4](https://github.com/vikejs/vike-solid/compare/v0.7.3...v0.7.4) (2024-09-04)


### Bug Fixes

* add vite as peer dependency (fix [#110](https://github.com/vikejs/vike-solid/issues/110)) ([704e0a7](https://github.com/vikejs/vike-solid/commit/704e0a7ae3dd41e350d0a3f50516e0ebeee6a90d))
* useData lose reactivity ([3fa1f95](https://github.com/vikejs/vike-solid/commit/3fa1f9561a1fa7f8811e67b6b3fb020cc4223955))



## [0.7.3](https://github.com/vikejs/vike-solid/compare/v0.7.2...v0.7.3) (2024-08-24)


### Bug Fixes

* make useConfig() work for vike-solid hooks ([addbecd](https://github.com/vikejs/vike-solid/commit/addbecdae7d1caffdd1c0f45b1e6233c16bcebb6))
* use vike@0.4.191 ([1a27788](https://github.com/vikejs/vike-solid/commit/1a277885768599fa4a12f10c33ee9972bd6db561))


### Features

* new setting [Wrapper](https://vike.dev/Wrapper) ([12eb11e](https://github.com/vikejs/vike-solid/commit/12eb11e3266743bc206d766c476a1607963f3106))


### BREAKING CHANGES

* Update to `vike@0.4.191` or above.



## [0.7.2](https://github.com/vikejs/vike-solid/compare/v0.7.1...v0.7.2) (2024-08-17)


### Bug Fixes

* enable useConfig() after hydration ([#179](https://github.com/vikejs/vike-solid/issues/179)) ([0d28905](https://github.com/vikejs/vike-solid/commit/0d289053eb0ea3717de8b2b82f0a49bf28436219))
* fix `useConfig()` for `{body,html}Attributes` (vikejs/vike-vue[#180](https://github.com/vikejs/vike-solid/issues/180)) ([bf3c091](https://github.com/vikejs/vike-solid/commit/bf3c091d6185634027c7a46b5d19a29b6f5559df))
* fix callable cumulative configs ([56682a8](https://github.com/vikejs/vike-solid/commit/56682a8576eeeb2b5ba14c65045bd99dfeea3cb5))
* fix JSDoc ([5d1187b](https://github.com/vikejs/vike-solid/commit/5d1187bd8967e9990849b7fc21df62cbb81f35ed))
* JSDocs typo ([8a9d46f](https://github.com/vikejs/vike-solid/commit/8a9d46fe61ce2e7dcac26ac5bc96e78c69a0ab1b))
* support callable cumulative configs ([9f18380](https://github.com/vikejs/vike-solid/commit/9f18380971d15d3781fa190c72456619600bb0eb))
* update lang upon useConfig() ([b2818be](https://github.com/vikejs/vike-solid/commit/b2818be5db3453d94dff2ed797775acbd3925d34))



## [0.7.1](https://github.com/vikejs/vike-solid/compare/v0.7.0...v0.7.1) (2024-08-12)


### Bug Fixes

* don't unnecessarily pass useConfig() values to client-side ([613bce3](https://github.com/vikejs/vike-solid/commit/613bce3383ffe0ff33bad647c6fb0322e7461779))
* update peerDependencies list ([d5051e1](https://github.com/vikejs/vike-solid/commit/d5051e105d97f3b04340a1eb7d8fdc7afa3c28fb))


### Features

* new [components `<Head>` and `<Config>`](https://vike.dev/useConfig#config-head) ([#104](https://github.com/vikejs/vike-solid/issues/104)) ([ed1c070](https://github.com/vikejs/vike-solid/commit/ed1c070ef4bc2d4ee158d21ab1a151df07ed924b))
* support setting `{body,html}Attributes` based on `pageContext` ([ce05a56](https://github.com/vikejs/vike-solid/commit/ce05a564dac219d1f08f3ca9b4483a8f87aab785))



# [0.7.0](https://github.com/vikejs/vike-solid/compare/v0.6.2...v0.7.0) (2024-08-06)


### Bug Fixes

* avoid the default of title/lang setting to override Head setting ([1f91f16](https://github.com/vikejs/vike-solid/commit/1f91f16a54c1539fa4ad169afffb36458ba1d1b1))
* export Vike config only at /config ([d66c678](https://github.com/vikejs/vike-solid/commit/d66c678419719e3ac74bb92c23813a54aab8b4af))
* fix type Config['title'] ([964bb66](https://github.com/vikejs/vike-solid/commit/964bb668687e179e2e6b77036420d055721cc64b))
* improve JSDocs ([d759f7e](https://github.com/vikejs/vike-solid/commit/d759f7e4b88b996483ec70f6bd93bb2e24df17dc))
* make favicon setting global ([e917040](https://github.com/vikejs/vike-solid/commit/e9170400a5b556c17c6973055c986f75003bebb5))
* make Head setting cumulative ([c5dd9bd](https://github.com/vikejs/vike-solid/commit/c5dd9bd104fa31669ea8b2a847d855e8edbc4d52))
* make title setting generate <meta property="og:title"> ([8681dd3](https://github.com/vikejs/vike-solid/commit/8681dd3bbe3bedf4228afae23d98f8b75706f315))
* remove <ClientOnly> component ([ab747da](https://github.com/vikejs/vike-solid/commit/ab747da60c7039e9cbebb8896d068ce51bf33441))


### Features

* [useConfig()](https://vike.dev/useConfig) ([88496ed](https://github.com/vikejs/vike-solid/commit/88496ed5a59673f81ecbe33a336e3c13ac69c035))
* new hook [`onAfterRenderClient`](https://vike.dev/onAfterRenderClient) ([149f555](https://github.com/vikejs/vike-solid/commit/149f555c0ef06be3099126cb6ab1d807fe9c1be3))
* new setting `viewport` ([bb60ac2](https://github.com/vikejs/vike-solid/commit/bb60ac2981d023bf4f6f41daa0f8d69e7e4067fb))
* new settings [`description`](https://vike.dev/description) ([06c5461](https://github.com/vikejs/vike-solid/commit/06c5461eebebb09b749947f1abbf29643134b277))
* new settings [`htmlAttributes`](https://vike.dev/htmlAttributes) and [`bodyAttributes`](https://vike.dev/bodyAttributes) ([#169](https://github.com/vikejs/vike-solid/issues/169)) ([545eb8b](https://github.com/vikejs/vike-solid/commit/545eb8b26fb3b1183ee747721b7bb48048bf17c8))
* new settings [`image`](https://vike.dev/image) ([0c25292](https://github.com/vikejs/vike-solid/commit/0c25292e5b03cf07ab51fd7d6c5e7312d68b622e))


### BREAKING CHANGES

* component `<ClientOnly>` removed: use `clientOnly()` helper instead https://vike.dev/clientOnly
* The `Head` setting is now cumulative https://vike.dev/Head#cumulative
* The responsive viewport tag is now injected by default (`<meta name="viewport" content="width=device-width,initial-scale=1">`). If you already inject `<meta name="viewport">` then remove it or set the `viewport` setting to `null`, see https://vike.dev/viewport.
* The setting `favicon` now only accepts one global
value, see https://vike.dev/favicon#global
* The [`title` setting](https://vike.dev/title) now also adds the `<meta property="og:title">` tag; if you generate it yourself then make sure to remove it.
* Update to `vike@0.4.191` or above.



## [0.6.2](https://github.com/vikejs/vike-solid/compare/v0.6.1...v0.6.2) (2024-06-25)


### Features

* Add streaming support for Web Stream ([69ac3cd](https://github.com/vikejs/vike-solid/commit/69ac3cd3ca0948bbfff1e5f70e7e66b4a7512684))



## [0.6.1](https://github.com/vikejs/vike-solid/compare/v0.6.0...v0.6.1) (2024-06-22)


**For previous versions, see [MIGRATION.md](https://github.com/vikejs/vike-solid/blob/main/MIGRATION.md).**
