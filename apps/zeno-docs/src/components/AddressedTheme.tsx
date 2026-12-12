import { type ReactNode } from 'react';
import addressed from '../generated/addressed.json';
import { Addressed } from './PopColours';
import { ScrollTable } from './ScrollTable';

type Token = (typeof addressed.theme.tokens)[number];
type Theme = 'light' | 'dark';

const tokens: Token[] = addressed.theme.tokens;
const use = (variable: string): string => `var(${variable})`;
const themes: Theme[] = ['light', 'dark'];

function Chip({ theme, token }: { theme: Theme; token: Token }): ReactNode {
  return (
    <span className="token-theme">
      <Addressed theme={theme} className="pop-ground">
        <span
          className="token-chip"
          style={{ background: use(token.variable) }}
        />
      </Addressed>
      <code>{token[theme]}</code>
    </span>
  );
}

/** The Addressed theme's tokens of one group, in light and in dark. */
export function AddressedTokens({ group }: { group: string }): ReactNode {
  const rows = tokens.filter(token => token.name.startsWith(`${group}.`));
  if (rows.length === 0) throw new Error(`No Addressed tokens in "${group}"`);
  return (
    <ScrollTable label={`Addressed ${group}`}>
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Light</th>
          <th scope="col">Dark</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(token => (
          <tr key={token.name}>
            <td>
              <code>{token.variable}</code>
            </td>
            <td>
              <Chip theme="light" token={token} />
            </td>
            <td>
              <Chip theme="dark" token={token} />
            </td>
          </tr>
        ))}
      </tbody>
    </ScrollTable>
  );
}

/** The bordeaux ramp. It is the same in both themes. */
export function BordeauxRamp(): ReactNode {
  return (
    <div className="palette" data-brand="addressed">
      <div
        className="palette__row palette__row--named"
        role="group"
        aria-label="bordeaux"
      >
        <span className="palette__name">bordeaux</span>
        {addressed.theme.ramp.map(step => (
          <span key={step.step} className="palette__step">
            <span
              className="palette__colour"
              style={{ background: use(step.variable) }}
              title={`${step.variable}: ${step.value}`}
            />
            <span className="palette__label">{step.step}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const AREAS = [
  { name: 'guests', label: 'Guests', count: '128' },
  { name: 'send', label: 'Send', count: '3' },
  { name: 'site', label: 'Website', count: '12' },
  { name: 'day', label: 'The day', count: '86' },
];

/**
 * The scheme at work, in light and in dark: the page, a sheet on it, the one
 * action, a link, a gold number, and a tile for each of the four areas.
 */
export function SchemeSample(): ReactNode {
  return (
    <div className="scheme-samples">
      {themes.map(theme => (
        <Addressed key={theme} theme={theme} className="scheme-sample">
          <span className="scheme-sample__sheet">
            <span className="scheme-sample__title">Maya and Jordan</span>
            <span className="scheme-sample__line">
              <span className="scheme-sample__figure">128</span> guests invited,{' '}
              <span className="scheme-sample__figure">86</span> coming
            </span>
            <span className="scheme-sample__tiles">
              {AREAS.map(area => (
                <span
                  key={area.name}
                  className="scheme-sample__tile"
                  style={{
                    background: use(`--zeno-color-group-${area.name}-fill`),
                  }}
                >
                  <span
                    className="scheme-sample__dot"
                    style={{
                      background: use(`--zeno-color-group-${area.name}-icon`),
                    }}
                    aria-hidden="true"
                  />
                  {area.label}
                </span>
              ))}
            </span>
            <span className="scheme-sample__actions">
              <span className="scheme-sample__button">Send invitations</span>
              <span className="scheme-sample__link">Preview</span>
            </span>
          </span>
        </Addressed>
      ))}
    </div>
  );
}
