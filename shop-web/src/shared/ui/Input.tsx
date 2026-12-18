import { useId, type ComponentProps } from 'react';

export interface InputProps extends ComponentProps<'input'> {
  label: string;
}

export function Input({ label, id, className = '', ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className={`input ${className}`.trim()}>
      <label htmlFor={inputId} className="input__label">
        {label}
      </label>
      <input id={inputId} className="input__control" {...props} />
    </div>
  );
}
