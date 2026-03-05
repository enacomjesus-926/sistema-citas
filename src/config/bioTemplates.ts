export const bioTemplates = {
    elegant: {
        id: 'elegant',
        name: 'Elegante',
        template: (name: string, city: string) =>
            `Soy ${name}, una presencia exclusiva en ${city}. Me dedico a brindar experiencias de alta sofisticación donde la discreción y el detalle son mi sello personal. Mi enfoque combina la elegancia natural con una atención personalizada diseñada para los gustos más exigentes.`,
    },
    professional: {
        id: 'professional',
        name: 'Profesional',
        template: (_name: string, city: string) =>
            `Especialista en servicios de bienestar con enfoque en la excelencia. Ofrezco un servicio puntual y profesional en la ciudad de ${city}, garantizando un ambiente de respeto y confort. Mi compromiso es la satisfacción total a través de técnicas depuradas y un trato impecable.`,
    },
    modern: {
        id: 'modern',
        name: 'Moderna',
        template: (name: string, _city: string) =>
            `¡Hola! Soy ${name}. Me apasiona brindar experiencias únicas y memorables. Mi enfoque es fresco, dinámico y siempre orientado a superar tus expectativas. Si buscas calidad y una conexión auténtica, estás en el lugar correcto.`,
    }
} as const;

export type BioTemplateId = keyof typeof bioTemplates;
