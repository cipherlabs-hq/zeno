import { type CSSProperties, type ReactNode } from 'react';
import addressed from '../generated/addressed.json';
import { ScrollTable } from './ScrollTable';

type Pop = (typeof addressed.pop)[number];
type Role = Pop['pop'][number];
type Theme = 'light' | 'dark';

const pops: Pop[] = addressed.pop;

/** The colours with a place in the series, and that place. */
type Placed = Pop & { index: number };
const series = pops.filter((pop): pop is Placed => pop.index !== null);

/** "airmailBlue" as "airmail blue". */
const words = (name: string): string =>
  name.replace(/[A-Z]/g, letter => ` ${letter.toLowerCase()}`);

const use = (variable: string): string => `var(${variable})`;

/** The variables of one colour by role: wash, subtle, border, solid, onSolid, text. */
function byRole(roles: Role[]): Record<string, string> {
  return Object.fromEntries(roles.map(role => [role.role, use(role.variable)]));
}

/** The names a wedding sorts its guests by, to have something to label. */
const GROUPS = ['Family', 'Friends', 'Wedding party', 'Work'];

/**
 * A piece of the Addressed theme in one theme. data-brand and data-theme on
 * the same element make every token inside resolve for that brand and theme,
 * whatever the theme of the page is.
 */
export function Addressed({
  theme,
  className,
  children,
}: {
  theme: Theme;
  className: string;
  children: ReactNode;
}): ReactNode {
  return (
    <span data-brand="addressed" data-theme={theme} className={className}>
      {children}
    </span>
  );
}

/** The ramps. They are the same in both themes. */
export function PopPalette(): ReactNode {
  return (
    <div className="palette" data-brand="addressed">
      {pops.map(pop => (
        <div
          key={pop.name}
          className="palette__row palette__row--named"
          role="group"
          aria-label={words(pop.name)}
        >
          <span className="palette__name">{words(pop.name)}</span>
          {pop.steps.map(step => (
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
      ))}
    </div>
  );
}

/** A tag, an avatar and a chart bar in one colour and one theme. */
function Uses({
  theme,
  pop,
  label,
}: {
  theme: Theme;
  pop: Placed;
  label: string;
}): ReactNode {
  const c = byRole(pop.category);
  const tint: CSSProperties = { background: c.subtle, color: c.text };
  return (
    <Addressed theme={theme} className="pop-uses">
      <span className="pop-uses__tag" style={tint}>
        {label}
      </span>
      <span
        className="pop-uses__avatar"
        style={{ background: c.solid, color: c.onSolid }}
        aria-hidden="true"
      >
        {label.charAt(0)}
      </span>
      <span
        className="pop-uses__track"
        style={{ background: c.subtle, borderColor: c.border }}
        aria-hidden="true"
      >
        <span
          className="pop-uses__fill"
          style={{ background: c.solid, width: `${95 - pop.index * 15}%` }}
        />
      </span>
    </Addressed>
  );
}

/**
 * The category series in order, each drawn as a tag, an avatar and a chart
 * bar, in light and in dark.
 */
export function CategorySeries(): ReactNode {
  const rows = series;
  return (
    <ScrollTable label="color.category">
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Colour</th>
          <th scope="col">Light</th>
          <th scope="col">Dark</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(pop => (
          <tr key={pop.name}>
            <td>
              <code>--zeno-color-category-{pop.index}-*</code>
            </td>
            <td>{words(pop.name)}</td>
            <td>
              <Uses theme="light" pop={pop} label={GROUPS[pop.index - 1]} />
            </td>
            <td>
              <Uses theme="dark" pop={pop} label={GROUPS[pop.index - 1]} />
            </td>
          </tr>
        ))}
      </tbody>
    </ScrollTable>
  );
}

function Chip({ theme, role }: { theme: Theme; role: Role }): ReactNode {
  return (
    <span className="token-theme">
      <Addressed theme={theme} className="pop-ground">
        <span
          className="token-chip"
          style={{ background: use(role.variable) }}
        />
      </Addressed>
      <code>{role[theme]}</code>
    </span>
  );
}

/**
 * The six tokens of one pop colour, in both themes. With `series`, the same
 * colour under its `color.category` name.
 */
export function PopTokens({
  name,
  series: inSeries = false,
}: {
  name: string;
  series?: boolean;
}): ReactNode {
  const pop = pops.find(candidate => candidate.name === name);
  if (!pop) throw new Error(`No pop colour "${name}"`);
  if (inSeries && pop.index === null) {
    throw new Error(`"${name}" is not in the series`);
  }
  const rows = inSeries ? pop.category : pop.pop;
  return (
    <ScrollTable
      label={inSeries ? `color.category.${pop.index}` : `color.pop.${pop.name}`}
    >
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Light</th>
          <th scope="col">Dark</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(role => (
          <tr key={role.variable}>
            <td>
              <code>{role.variable}</code>
            </td>
            <td>
              <Chip theme="light" role={role} />
            </td>
            <td>
              <Chip theme="dark" role={role} />
            </td>
          </tr>
        ))}
      </tbody>
    </ScrollTable>
  );
}

/** A highlight card: one moment on a view, in one pop colour. */
export function PopHighlight(): ReactNode {
  const pop = pops.find(candidate => candidate.name === 'peacock') ?? pops[0];
  const c = byRole(pop.pop);
  return (
    <div className="pop-highlights">
      {(['light', 'dark'] as const).map(theme => (
        <Addressed key={theme} theme={theme} className="pop-highlight">
          <span
            className="pop-highlight__card"
            style={{ background: c.wash, borderColor: c.border }}
          >
            <span className="pop-highlight__figure" style={{ color: c.text }}>
              100 replies
            </span>
            <span className="pop-highlight__note">
              Two thirds of the guest list has answered.
            </span>
          </span>
        </Addressed>
      ))}
    </div>
  );
}
