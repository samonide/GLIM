import type { ReactNode } from 'react';

interface ChoicesProps<T extends string> {
  readonly name: string;
  readonly options: readonly { readonly id: T; readonly name: string }[];
  readonly value: T;
  readonly onChange: (id: T) => void;
  readonly preview: (id: T) => ReactNode;
}

/** A grid of pictured radio buttons. Native inputs give it arrow-key support. */
export function Choices<T extends string>({ name, options, value, onChange, preview }: ChoicesProps<T>) {
  return (
    <div className="choices">
      {options.map((o) => (
        <label key={o.id} className="choice">
          <input type="radio" name={name} value={o.id} checked={o.id === value} onChange={() => onChange(o.id)} />
          {preview(o.id)}
          <span>{o.name}</span>
        </label>
      ))}
    </div>
  );
}
