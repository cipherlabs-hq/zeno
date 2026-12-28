import CodeBlock from '@theme/CodeBlock';
import { type CSSProperties, type ReactNode, useState } from 'react';
import {
  type BrandTheme,
  exactTheme,
  GROUNDS,
  type Mode,
  parseHex,
  passes,
  readableTheme,
  themeCss,
} from '../lib/brand-theme';

const START = '#1a4fa3';
const MODES: Mode[] = ['light', 'dark'];

const properties = (theme: BrandTheme, mode: Mode): CSSProperties =>
  ({
    ...Object.fromEntries(
      Object.entries(theme.tokens).map(([name, value]) => [
        `--zeno-color-${name}`,
        value,
      ])
    ),
    background: GROUNDS[mode].page,
  }) as CSSProperties;

/** A few parts of the stylesheet, drawn with the theme. */
function Sample({ theme, mode }: { theme: BrandTheme; mode: Mode }): ReactNode {
  return (
    <section
      className="brand-sample"
      data-theme={mode}
      style={properties(theme, mode)}
      aria-label={mode === 'light' ? 'Light theme' : 'Dark theme'}
    >
      <div className="zeno-stack">
        <div className="zeno-row" data-gap="2">
          <button type="button" className="zeno-button">
            Book a visit
          </button>
          <button type="button" className="zeno-button" data-variant="outline">
            Call us
          </button>
        </div>
        <div className="zeno-field">
          <label className="zeno-label" htmlFor={`brand-name-${mode}`}>
            Name
          </label>
          <input
            className="zeno-input"
            id={`brand-name-${mode}`}
            defaultValue="Ada Lovelace"
          />
        </div>
        <label className="zeno-choice">
          <input className="zeno-checkbox" type="checkbox" defaultChecked />
          Remind me the day before
        </label>
        <p>
          Read{' '}
          <a className="zeno-link" href="#the-stylesheet">
            what to bring
          </a>{' '}
          first.
        </p>
      </div>
    </section>
  );
}

function Checks({ theme, mode }: { theme: BrandTheme; mode: Mode }): ReactNode {
  return (
    <table>
      <caption>{mode === 'light' ? 'Light theme' : 'Dark theme'}</caption>
      <thead>
        <tr>
          <th scope="col">Where</th>
          <th scope="col">Contrast</th>
          <th scope="col">Needs</th>
          <th scope="col">Result</th>
        </tr>
      </thead>
      <tbody>
        {theme.checks.map(({ what, ratio, needs }) => (
          <tr key={what}>
            <td>{what}</td>
            {/* Cut, not rounded, so 4.496 never reads as a pass. */}
            <td>{(Math.floor(ratio * 100) / 100).toFixed(2)}:1</td>
            <td>{needs}:1</td>
            <td>{ratio >= needs ? 'Readable' : 'Too hard to read'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Pick a colour, see Zeno in it, and take the stylesheet away. */
export function BrandTool(): ReactNode {
  const [text, setText] = useState(START);
  const [brand, setBrand] = useState(START);
  const [exact, setExact] = useState(true);
  const invalid = parseHex(text) === null;

  const change = (value: string): void => {
    setText(value);
    const colour = parseHex(value);
    if (colour) setBrand(colour);
  };

  const make = exact ? exactTheme : readableTheme;
  // The dark theme always takes the readable shade: a colour made for paper
  // is almost never light enough for a dark page.
  const themes = {
    light: make(brand, 'light'),
    dark: readableTheme(brand, 'dark'),
  };
  const readable = passes(themes.light);
  const nearest = readableTheme(brand, 'light').tokens['accent-solid'];

  return (
    <div className="brand-tool">
      <div className="brand-tool__controls">
        <div className="zeno-field">
          <label className="zeno-label" htmlFor="brand-hex">
            Brand colour
          </label>
          <input
            className="zeno-input"
            id="brand-hex"
            value={text}
            onChange={event => change(event.target.value)}
            aria-invalid={invalid ? true : undefined}
            aria-describedby="brand-hex-help"
            spellCheck={false}
            autoComplete="off"
          />
          <p
            className={invalid ? 'zeno-field-error' : 'zeno-field-hint'}
            id="brand-hex-help"
          >
            {invalid
              ? 'Enter a hex colour, such as #1a4fa3.'
              : 'A hex colour, such as #1a4fa3.'}
          </p>
        </div>
        <input
          className="brand-tool__picker"
          type="color"
          aria-label="Pick the brand colour"
          value={brand}
          onChange={event => change(event.target.value)}
        />
      </div>

      <label className="zeno-choice">
        <input
          className="zeno-switch"
          type="checkbox"
          role="switch"
          checked={!exact}
          onChange={event => setExact(!event.target.checked)}
        />
        Use the nearest readable shade
      </label>

      <div role="status" className="brand-tool__verdict">
        <div
          className="zeno-alert"
          data-tone={readable ? 'success' : 'warning'}
        >
          <p>
            {readable
              ? `${themes.light.tokens['accent-solid']} is readable everywhere Zeno uses it.`
              : `${brand} is too hard to read in places. The nearest shade that works is ${nearest}.`}
          </p>
        </div>
      </div>

      <div className="brand-tool__samples">
        {MODES.map(mode => (
          <Sample key={mode} theme={themes[mode]} mode={mode} />
        ))}
      </div>

      <div className="brand-tool__checks">
        {MODES.map(mode => (
          <Checks key={mode} theme={themes[mode]} mode={mode} />
        ))}
      </div>

      <h2 id="the-stylesheet">Your stylesheet</h2>
      <p>
        Save this as <code>brand.css</code> and load it after{' '}
        <code>@usezeno/tokens/css</code>.
      </p>
      <CodeBlock language="css">
        {themeCss(themes.light, themes.dark)}
      </CodeBlock>
    </div>
  );
}
