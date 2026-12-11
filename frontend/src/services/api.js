const api = import.meta.env.VITE_API_URL || '';

export async function get(path, errorMessage) {
    const r = await fetch(api + path);

    if (!r.ok) {
        throw Error(errorMessage || `API error ${r.status}`);
    }

    return r.json();
}
