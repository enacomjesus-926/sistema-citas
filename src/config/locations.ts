export const CHILE_LOCATIONS = [
    { id: "stgo", name: "Santiago", slug: "santiago", region: "Metropolitana" },
    { id: "vina", name: "Viña del Mar", slug: "vina-del-mar", region: "Valparaíso" },
    { id: "conc", name: "Concepción", slug: "concepcion", region: "Biobío" },
    { id: "anto", name: "Antofagasta", slug: "antofagasta", region: "Antofagasta" },
    { id: "vallenar", name: "Vallenar", slug: "vallenar", region: "Atacama" },
    { id: "la-serena", name: "La Serena", slug: "la-serena", region: "Coquimbo" },
    { id: "temuco", name: "Temuco", slug: "temuco", region: "Araucanía" },
    { id: "puerto-montt", name: "Puerto Montt", slug: "puerto-montt", region: "Los Lagos" },
] as const;

export type CitySlug = (typeof CHILE_LOCATIONS)[number]["slug"];
export const CITY_SLUGS = CHILE_LOCATIONS.map((loc) => loc.slug) as [CitySlug, ...CitySlug[]];

export const getLocationBySlug = (slug: string) => {
    return CHILE_LOCATIONS.find((loc) => loc.slug === slug);
};
