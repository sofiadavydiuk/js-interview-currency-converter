import React, { useEffect, useState } from 'react';
import { fetchCurrencies, convertCurrency, type Currency } from '../api/currencyBeaconClient';
import CurrencySelect from './CurrencySelect';

function CurrencyConverter() {
    const [currencies, setCurrencies] = useState<Currency[]>([]);
    const [fromCode, setFromCode] = useState('EUR');
    const [toCode, setToCode] = useState('USD');
    const [amountFrom, setAmountFrom] = useState('10');
    const [amountTo, setAmountTo] = useState('');
    const [loadingList, setLoadingList] = useState(false);
    const [loadingConvert, setLoadingConvert] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function load() {
            try {
                setLoadingList(true);
                setError(null);
                const list = await fetchCurrencies('fiat');
                setCurrencies(list);

                const codes = list.map((c) => c.code);
                if (!codes.includes('EUR') && list[0]) {
                    setFromCode(list[0].code);
                }
                if (!codes.includes('USD') && list[1]) {
                    setToCode(list[1].code);
                }
            } catch (err: any) {
                console.error(err);
                setError(err?.message || 'Failed to load currencies');
            } finally {
                setLoadingList(false);
            }
        }

        load();
    }, []);

    async function handleConvert() {
        const value = Number(amountFrom);
        if (!Number.isFinite(value) || value <= 0) {
            setError('Please enter a positive number.');
            return;
        }

        try {
            setLoadingConvert(true);
            setError(null);
            const result = await convertCurrency({
                from: fromCode,
                to: toCode,
                amount: value,
            });
            setAmountTo(result.toFixed(2));
        } catch (err: any) {
            console.error(err);
            setError(err?.message || 'Conversion failed');
            setAmountTo('');
        } finally {
            setLoadingConvert(false);
        }
    }

    function handleSwap() {
        setFromCode(toCode);
        setToCode(fromCode);
        setAmountTo('');
    }

    const ready = currencies.length > 0 && !loadingList;

    return (
        <div
            style={{
                maxWidth: 480,
                margin: '0 auto',
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
            }}
        >
            <h1>Currency converter</h1>

            {error && <p style={{ color: 'red' }}>{error}</p>}

            {loadingList && <p>Loading currencies…</p>}

            {ready && (
                <>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                        <CurrencySelect
                            label="From"
                            value={fromCode}
                            onChange={setFromCode}
                            options={currencies}
                        />

                        <button
                            type="button"
                            onClick={handleSwap}
                            style={{ height: 32, marginBottom: 4 }}
                        >
                            ↔
                        </button>

                        <CurrencySelect
                            label="To"
                            value={toCode}
                            onChange={setToCode}
                            options={currencies}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <span>Amount</span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={amountFrom}
                                onChange={(e) => setAmountFrom(e.target.value)}
                            />
                        </label>

                        <button
                            type="button"
                            onClick={handleConvert}
                            disabled={loadingConvert || !ready}
                        >
                            {loadingConvert ? 'Converting…' : 'Convert'}
                        </button>

                        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <span>Result</span>
                            <input type="text" value={amountTo} readOnly />
                        </label>
                    </div>
                </>
            )}
        </div>
    );
}

export default CurrencyConverter;