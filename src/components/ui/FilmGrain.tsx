'use client';

/**
 * FilmGrain — the atmospheric top layer of the whole experience.
 * Pure CSS/SVG, pointer-events-none, GPU-cheap (transform + opacity only).
 *
 * Layers: animated fractal grain, scanlines, cinematic vignette, and two
 * slow colour leaks tinted with the admin-controlled theme accents.
 */
export default function FilmGrain() {
  return (
    <div className="film-grain-root" aria-hidden="true">
      <div className="film-grain__leak" />
      <div className="film-grain__noise" />
      <div className="film-grain__scanlines" />
      <div className="film-grain__vignette" />
    </div>
  );
}
