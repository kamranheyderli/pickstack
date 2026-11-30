/** The demo stylesheet of `plain-css.ts` written with Sass variables and nesting. */
export default `$text: #0f172a;
$muted: #475569;
$surface: #fff;
$background: #f8fafc;
$accent-hover: #334155;

:root {
  font-family: system-ui, sans-serif;
  color: $text;
  background: $background;
}

body {
  margin: 0;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rem;
  padding: 2rem;
  box-sizing: border-box;
}

.title {
  font-size: 1.875rem;
  margin: 0;
}

.nav {
  display: flex;
  gap: 1rem;
}

.link {
  color: $muted;
  text-decoration: none;
  font-weight: 500;

  &:hover {
    color: $text;
  }
}

.page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.text {
  max-width: 28rem;
  text-align: center;
  color: $muted;
}

.card {
  background: $surface;
  padding: 2rem;
  border-radius: 1rem;
  box-shadow: 0 1px 3px rgba($text, 0.08);
  text-align: center;
}

.count {
  font-size: 3rem;
  font-weight: 700;
  margin: 0;
  font-variant-numeric: tabular-nums;
}

.row {
  margin-top: 1.5rem;
  display: flex;
  justify-content: center;
  gap: 0.75rem;
}

.btn {
  background: $text;
  color: $surface;
  border: 0;
  border-radius: 0.5rem;
  padding: 0.5rem 1rem;
  font: inherit;
  cursor: pointer;

  &:hover {
    background: $accent-hover;
  }
}

.guide {
  width: 100%;
  max-width: 36rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.heading {
  margin: 0;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: $muted;
}

.chips {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.chip {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  background: $surface;
  border: 1px solid #e2e8f0;
  color: $muted;
  font-size: 0.875rem;
  text-decoration: none;
}

a.chip:hover {
  border-color: #94a3b8;
  color: $text;
}

.steps {
  margin: 0;
  padding-left: 1.25rem;
  color: $muted;
  line-height: 1.75;
}

.demos {
  width: 100%;
  max-width: 56rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  gap: 2.5rem;
}

.demo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}
`;
