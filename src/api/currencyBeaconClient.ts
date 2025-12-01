const API_BASE_URL = 'https://api.currencybeacon.com/v1';
const API_KEY = import.meta.env.VITE_CURRENCYBEACON_API_KEY as string;

if (!API_KEY) {
    console.warn(
        'Missing VITE_CURRENCYBEACON_API_KEY. Please add it to your .env file.'
    );
}

type RawCurrency = {
    short_code: string;
    name: string;
};

type CurrenciesResponse = {
    response: {
        [key: string]: RawCurrency;
    };
};

export type Currency = {
    code: string;
    name: string;
};

export async function fetchCurrencies(
    type: 'fiat' | 'crypto' = 'fiat'
): Promise<Currency[]> {
    const url = new URL(`${API_BASE_URL}/currencies`);
    url.searchParams.set('type', type);
    url.searchParams.set('api_key', API_KEY);

    const res = await fetch(url.toString());
    if (!res.ok) {
        throw new Error(`Failed to load currencies (${res.status})`);
    }

    const data: CurrenciesResponse = await res.json();

    const items = Object.values(data.response);

    const currencies: Currency[] = items
        .map((item) => ({
            code: item.short_code,
            name: item.name,
        }))

        .filter((c) => typeof c.code === 'string' && c.code.length === 3);

    currencies.sort((a, b) => a.code.localeCompare(b.code));

    return currencies;
}

type ConvertParams = {
    from: string;
    to: string;
    amount: number;
};

type ConvertResponse = {
    response: {
        value: number;
    };
};

export async function convertCurrency({
                                          from,
                                          to,
                                          amount,
                                      }: ConvertParams): Promise<number> {
    const url = new URL(`${API_BASE_URL}/convert`);
    url.searchParams.set('from', from);
    url.searchParams.set('to', to);
    url.searchParams.set('amount', String(amount));
    url.searchParams.set('api_key', API_KEY);

    const res = await fetch(url.toString());
    if (!res.ok) {
        throw new Error(`Failed to convert (${res.status})`);
    }

    const data: ConvertResponse = await res.json();
    return data.response.value;
}