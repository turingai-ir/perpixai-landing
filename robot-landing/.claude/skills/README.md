# Project skills

Skills for building a cinematic landing page. Claude Code loads them automatically from `.claude/skills/`.
They were copied from their upstream repositories on 2026-10-22, and each one keeps its own license.

## Cinematic scroll & motion — [MengTo/skills](https://github.com/MengTo/skills) @ `398cd41` (MIT)
| Skill | Use for |
| --- | --- |
| `build-awwwards-quality-sites` | Art direction and build of Awwwards-level, motion-led sites |
| `cinematic-scroll-storytelling` | Lenis + ScrollTrigger storytelling, preloaders, sticky stacks |
| `cinematic-gsap-lenis-motion-system` | Full motion system: reveals, parallax, magnetic hovers, cursor |
| `gsap-scrolltrigger-storytelling` | Pinned product storytelling with progressive reveals |
| `scroll-scrubbed-visual-sequence` | Scroll-scrubbed video / image sequences (Apple-style) |
| `horizontal-scroll-scenes` | Scene-by-scene horizontal chapters driven by vertical scroll |
| `masked-reveal`, `staggered-word-reveal`, `scroll-scrubbed-word-reveal` | Kinetic typography reveals |
| `build-threejs-scroll-worlds` | 3D scroll-driven worlds and camera journeys |
| `add-shader-cursor-trail`, `atmosphere-background` | Shader cursor trail, atmospheric light backgrounds |
| `landing-page` | Landing-page structure, conversion and copy |
| `no-ai-design-slop` | Quality gate against generic AI-looking design |
| `optimize-web-animations` | Animation performance and memory-leak audits |

## Animation library — [greensock/gsap-skills](https://github.com/greensock/gsap-skills) @ `aed9cfd` (MIT)
`gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-utils`, `gsap-performance`, `gsap-react`

## 3D & shaders
| Skill | Source |
| --- | --- |
| `threejs-fundamentals`, `threejs-shaders`, `threejs-postprocessing`, `threejs-animation`, `threejs-performance` | [CloudAI-X/threejs-skills](https://github.com/cloudai-x/threejs-skills) @ `0e18186` (MIT) |
| `shader-dev` (GLSL, ray marching, SDF, particles) | [MiniMax-AI/skills](https://github.com/MiniMax-AI/skills) @ `60aaae5` (MIT) |

## Design direction & quality
| Skill | Source |
| --- | --- |
| `frontend-design`, `webapp-testing` | [anthropics/skills](https://github.com/anthropics/skills) @ `dbd4588` |
| `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) @ `8644175` (Apache-2.0) |
| `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) @ `063bee9` |
| `page-transition-animation` | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills) @ `b6dba3e` (MIT) |

## SEO, copy and conversion (added 2026-12-24)
| Skill | Source |
| --- | --- |
| `seo`, `seo-technical`, `seo-page`, `seo-schema`, `seo-content`, `seo-geo`, `seo-images`, `seo-sitemap` | [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo) @ `f599db7` (MIT) |
| `copywriting`, `copy-editing`, `cro`, `signup`, `content-strategy`, `site-architecture`, `programmatic-seo` | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) @ `52e78c7` (MIT) |
| `design-taste-frontend`, `taste-copywriting` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) @ `bada7b7` (MIT) |
| `canvas-design` | [anthropics/skills](https://github.com/anthropics/skills) @ `719bc4d` |
| `graphify` | Written for this repo; the tool is [Graphify](https://github.com/Graphify-Labs/graphify) 0.9.132 in `.claude/tools/` (not committed) |

- claude-seo: hooks, sub-agents and the other sub-skills were left out, so `/seo audit` cannot delegate. Its Python tools need `/seo setup` first.
- taste-skill: its Stop hook was removed, and `design-taste-frontend` (121 MB) is not committed. It advises against neon and purple: the art direction in CLAUDE.md wins.

Notes:
- The large `demo/` folders of `gsap-scrolltrigger-storytelling` and `masked-reveal` were left out to keep the repo small; they are in the upstream repo.
- `impeccable/scripts/impeccable` downloads a helper binary the first time it runs.
