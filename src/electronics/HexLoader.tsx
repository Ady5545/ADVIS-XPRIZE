import { useState } from 'react';
import { MAX_HEX_CHARS, loadHex } from './avr';
import type { CompiledProgram } from './sketch';

export type LoadedHex = { name: string; program: Extract<CompiledProgram, { error: null }> };

/** Loads a compiled sketch to run on the emulated chip instead of the typed code. */
export function HexLoader({ loaded, onChange }: { loaded: LoadedHex | null; onChange: (next: LoadedHex | null) => void }) {
  const [error, setError] = useState('');
  const load = async (file: File) => {
    const program = file.size > MAX_HEX_CHARS ? { error: 'The HEX file is too large.' } : loadHex(await file.text());
    setError(program.error ?? '');
    if (program.error === null) onChange({ name: file.name, program });
  };
  return (
    <div className="text-xs">
      <label className="block">
        Full Arduino C++: load a compiled .hex (Arduino IDE, Sketch → Export Compiled Binary)
        <input type="file" accept=".hex" className="mt-1 block min-h-11 w-full"
          onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; if (file) void load(file); }} />
      </label>
      {loaded && (
        <p role="status">
          Running {loaded.name} on an emulated ATmega328P. The code box is ignored.{' '}
          <button type="button" className="advis-button min-h-11" onClick={() => onChange(null)}>Remove .hex</button>
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
