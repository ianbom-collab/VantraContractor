# Reference specification

Inspected https://arctex.id/ on October 23, 2026. The rendered reference, not generic architecture conventions, defines the layout. Full source measurements and transcribed project metadata are in `artifacts/reference/inspection.json`.

## Shared geometry

- Raleway, primarily weight 300. Section headings: `clamp(2rem, 3.4vw, 3.15rem)`, line height 1.14. About heading: `clamp(2.15rem, 4.2vw, 3.5rem)`, line height 1.12.
- Maximum container width 1600px. Horizontal gutters `clamp(1.5rem, 4.2vw, 4rem)`. Standard section padding `clamp(3rem, 5vw, 4.5rem)`.
- Fixed header height `clamp(4.5rem, 6vw, 5.5rem)`. Transparent initially; opaque after 16px scroll. Hamburger and fullscreen menu on desktop and mobile. Centered symbol, vertical navigation, bottom social links.
- Homepage order: hero, services, process, latest work, inquiry, about/team, footer. No visible hero headline.

## Components and breakpoints

- Hero: 100svh, five cover photographs, 3000ms interval, 1000ms crossfade, lower-center Explore anchor. No visible carousel pagination in the original.
- Services: four small illustrations, not photographic cards. One column below 768px, two from 768px, four from 1280px. Cropped internal dividers preserve the open outer edge.
- Process: six stages, centered numbers and copy, internal rules. One column below 768px, two from 768px, three from 1280px.
- Project tiles: 3:4, max-height 75svh, text over lower image gradient. One column below 640px, two from 640px, four from 1024px.
- Inquiry: centered 672px-wide container, floating field labels, default Residential project type, WhatsApp handoff. No API or server success response.
- About/team: two editorial columns from 1024px; stacked copy and horizontally scrolling portraits below. Both portraits fit on desktop, disabling both arrows.
- Footer: information left, wordmark right from 768px; wordmark above information below 768px.

## Routes

`/`, `/works`, and `/works/{rumah-teduh,kayu-loft,villa-saka,atrium-niaga,selasar-ampat,tangga-bening,ruang-cahaya,dapur-terbuka,balai-senja}`.

The work listing retains all nine projects in that order. All details share the observed gallery-first layout followed by project heading, seven metadata/concept rows, inquiry, and footer. Each has ten images. Gallery: three 3:2 slides at 1024px and wider; one 16:9 slide on tablet; one 4:3 slide on mobile. Loop, drag, arrows, ten indicators, full-resolution links opening a new tab.

## Controlled changes

Use the requested dark tokens instead of paper sections. Original geometry and font remain unchanged. Architecture/interior photography is replaced with locally stored Pexels photography; all sources and photographers appear in `artifacts/asset-manifest.json`. Original genuine team portraits are the user-approved exception. Brand marks and service illustrations are retained as non-photographic brand assets. Never imply stock photography depicts the actual listed projects.

Reference company-profile link was verified as a public Google Drive page titled `ARCTEX INDONESIA - COMPANY PROFILE.pdf`. The inquiry and contact destination is the reference's existing WhatsApp number, `62811288399`.

## Validation

Compare reference and local production rendering at 1440x900, 1920x1080, 768x1024, 390x844, and 375x812. Freeze automatic motion, load lazy images, compare geometry and wrapping separately from intentional color and photo differences. Review each section during implementation, then repeat the complete route matrix. Never treat static checks as visual QA.
