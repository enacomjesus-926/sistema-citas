import { z } from "zod";
import { CITY_SLUGS } from "@/config/locations";

export const RegisterModelSchema = z.object({
    email: z.string().email("Formato de correo electrónico inválido"),
    password: z
        .string()
        .min(8, "La contraseña debe tener al menos 8 caracteres")
        .regex(/[A-Z]/, "La contraseña debe incluir al menos una mayúscula")
        .regex(/[0-9]/, "La contraseña debe incluir al menos un número"),
    stageName: z
        .string()
        .min(3, "El nombre artístico debe tener al menos 3 caracteres")
        .max(50, "El nombre artístico no debe exceder los 50 caracteres"),
    city: z.enum(CITY_SLUGS, {
        message: "Ubicación no soportada actualmente",
    }),
});

export type RegisterModelInput = z.infer<typeof RegisterModelSchema>;
