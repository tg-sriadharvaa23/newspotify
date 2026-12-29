# Crave: Spotify remixed as food delivery

**Idea:** choose food the way you choose music. Browse mixes, add with one tap, follow your order like a song that's playing.

## Screen flow
Home → Search & categories → Dish playlist → Now delivering

## What I kept from Spotify (interaction style)
- Ready-made mixes with a single play button
- Heart to save, shuffle to discover
- A persistent control for the current order while browsing
- A full-screen live view with a progress bar and central pause button

## What I changed in the layout
- Home: category circles and one large mix card instead of a quick grid and shelves
- Explore: stacked category pills instead of square tiles
- Mix: compact header and two-column dish cards instead of a large cover and track list
- Live: large countdown and vertical route instead of a cover-art player
- Floating dock and cart bubble instead of a bottom bar and mini player

## What I changed, and why
| Spotify | Crave | Why |
|---|---|---|
| Songs | Dishes with price and veg/non-veg mark | People need cost and diet before choosing |
| Playlists | Meal mixes (Lunch, Late Night, Green) | Reduces decision fatigue |
| Play | Add mix | One tap builds a whole order |
| Shuffle | Surprise me | Helps when you can't decide |
| Mini player | Floating cart bubble | The order stays visible while browsing |
| Now Playing | Countdown and route tracking | The progress bar now means time to arrival |
| Play / pause | Pause live updates | Keeps the familiar central control |
| Dark theme, one accent | Vibrant gradients, a colour per section | Warm colours suit food and help you scan |

## Button logic
- **Primary** (lime, filled): the one main action on a screen
- **Ghost** (outline): secondary actions
- **Icon** (44 px circle): repeated actions such as add and save
- **Chips:** filters; the selected one is filled
- **Feedback:** buttons shrink when pressed; "+" turns into a green quantity

## Fidelity levels
- **Low-fi:** layout only, with placeholder boxes and lines
- **Mid-fi:** real content and hierarchy in greyscale
- **High-fi:** colour, gradients, imagery and motion

## Limits of this prototype
Sample data, emoji used as food art, no payment or address screens, and tracking is simulated.

## Added in this version
- Muted colour theme and an original Crave logo (a bowl with a play symbol)
- Add to cart button that turns into a minus / quantity / plus control
- Back button and navigation on the live screen
- Demo login and editable profile, saved only in this browser (not real authentication)
