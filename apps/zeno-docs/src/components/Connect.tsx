import CodeBlock from '@theme/CodeBlock';
import { type ReactNode, useId } from 'react';
import connect from '../connect.json';

/**
 * How to add the Zeno connector to an AI tool. Pick the tool, copy the
 * command. Every tool's command is in the page and CSS shows the chosen one,
 * so picking works before, and without, any script.
 */
export function Connect(): ReactNode {
  const name = useId();
  return (
    <div className="connect">
      <fieldset className="connect__tools">
        <legend>Your AI tool</legend>
        {connect.clients.map(({ id, label }, index) => (
          <label className="connect__tool" key={id}>
            <input
              type="radio"
              name={name}
              value={id}
              defaultChecked={index === 0}
            />
            {label}
          </label>
        ))}
      </fieldset>
      {connect.clients.map(({ id, label, how, language, code }) => (
        <section
          className="connect__panel"
          key={id}
          data-tool={id}
          aria-label={label}
        >
          <p>{how}</p>
          <CodeBlock language={language}>{code}</CodeBlock>
        </section>
      ))}
    </div>
  );
}
