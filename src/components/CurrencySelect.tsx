import React from 'react';
import type { Currency } from '../api/currencyBeaconClient';

type Props = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: Currency[];
};

function CurrencySelect({ label, value, onChange, options }: Props) {
    return (
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
            <span>{label}</span>
            <select value={value} onChange={(e) => onChange(e.target.value)}>
                {options.map((item) => (
                    <option key={item.code} value={item.code}>
                        {item.code} — {item.name}
                    </option>
                ))}
            </select>
        </label>
    );
}

export default CurrencySelect;