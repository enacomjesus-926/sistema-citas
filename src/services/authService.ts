import prisma from "@/lib/prisma";
import bcrypt from "bcrypt";
import { RegisterModelInput } from "@/lib/validations/auth";
import { getLocationBySlug } from "@/config/locations";

export class AuthService {
    /**
     * Registra una nueva modelo en el sistema.
     * Utiliza una transacción atómica para asegurar que el Usuario y su Perfil
     * se creen siempre de forma conjunta o fallen ambos.
     */
    static async registerModel(data: RegisterModelInput) {
        const { email, password, stageName, city: citySlug } = data;

        // 1. Validar que la ubicación exista en nuestra configuración (redundancia de seguridad)
        const location = getLocationBySlug(citySlug);
        if (!location) {
            throw new Error("UNSUPPORTED_LOCATION");
        }

        // 2. Verificar existencia previa
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new Error("EMAIL_ALREADY_REGISTERED");
        }

        // 3. Hashear contraseña
        const passwordHash = await bcrypt.hash(password, 12);

        // 4. Ejecutar creación atómica
        return await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email,
                    passwordHash,
                    role: "MODEL",
                },
            });

            // Generar un slug profesional: {nombrealt-ciudad-random}
            const profileSlug = `${stageName.toLowerCase().replace(/\s+/g, "-")}-${location.slug}-${Date.now().toString().slice(-4)}`;

            const profile = await tx.profile.create({
                data: {
                    userId: user.id,
                    slug: profileSlug,
                    city: location.name,
                    region: location.region,
                    coordinates: { lat: 0, lng: 0 },
                    status: "DRAFT",
                    verificationLevel: "BASIC",
                },
            });

            return { user, profile };
        });
    }
}
