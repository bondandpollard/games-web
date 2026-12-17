# Onion Salon 🧅

**Big styles for little onions!**

Onion Salon is a colourful, playful makeover game in which animated onion customers visit a salon to try new hairstyles, moustaches, makeup, jazzy outfits and accessories. The game was imagined by young game designer Iana Bond and developed together with AI assistance.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd.

Released under the MIT Licence. See [LICENSE](LICENSE) for details.

## Play

**[Play Onion Salon online](https://bondandpollard.github.io/games-web/games/onion-salon/)**

For local play, clone/download the [games-web repository](https://github.com/bondandpollard/games-web) and open `games/onion-salon/index.html` in a modern browser. No installation, account, internet connection or external libraries are required for local play.

## Your salon

Meet Ollie Onion, Ruby Red, Pearl Onion and Sunny Onion. Select a styling station and choose a look for your customer. Mix rainbow curls with a curly moustache, glitter makeup, a disco jacket and a crown, or invent a completely different combination.

- **Hair:** sprout, pink bob, rainbow curls and purple spikes.
- **Moustaches:** none, curly, big bushy and purple twirls.
- **Makeup:** natural, rosy cheeks, glitter and blue stars.
- **Clothes:** six outfits, from a plain top to a starry suit.
- **Extras:** glasses, bow tie, crown and necklace.

Press **Surprise me** to generate a random makeover. Press **Ta-da!** to reveal your creation and watch your customer celebrate. Choose **Next customer** to meet another onion, or **Start over** to reset the current look.

There is no wrong makeover, time limit or losing score. The makeover counter records completed reveals during the current session.

## Implementation

The entire game is contained in `index.html`. HTML and CSS provide the responsive interface and animation; inline SVG draws the customers and their styles; JavaScript manages customer selection, styling and the makeover counter. It uses no external libraries or services and does not transmit player data. Progress is not saved when the page is refreshed. The interface supports mouse, keyboard and touchscreen input, and respects the browser's reduced-motion preference.

## Publishing

Onion Salon is part of Retro Arcade. The `games-web` repository is published on GitHub Pages from the root of the `main` branch; this game is located under `games/onion-salon/`. The former standalone repository was retired following the 17 December 2026 consolidation.

No build step or server-side processing is required.

## Version

1.0.0 — first public release.

Created as a playful family game-design project, with AI-assisted implementation.
