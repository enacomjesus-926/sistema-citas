import { NextResponse } from "next/server";
import { RegisterModelSchema } from "@/lib/validations/auth";
import { AuthService } from "@/services/authService";

export async function POST(req: Request) {
    try {
        const body = await req.json();

        // 1. Validación de esquema con Zod
        const validation = RegisterModelSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message: "Datos de formulario inválidos",
                    errors: validation.error.flatten().fieldErrors
                },
                { status: 400 }
            );
        }

        // 2. Ejecución de lógica de negocio en el Service Layer
        await AuthService.registerModel(validation.data);

        return NextResponse.json(
            { message: "Registro exitoso. Tu cuenta ha sido creada como modelo en estado borrador." },
            { status: 201 }
        );

    } catch (error: unknown) {
        console.error("[REGISTER_MODEL_ERROR]:", error);

        // Manejo de errores de negocio específicos
        if (error instanceof Error) {
            if (error.message === "EMAIL_ALREADY_REGISTERED") {
                return NextResponse.json(
                    { message: "El correo electrónico ya se encuentra registrado en nuestra base de datos." },
                    { status: 409 }
                );
            }
            if (error.message === "UNSUPPORTED_LOCATION") {
                return NextResponse.json(
                    { message: "Ubicación no soportada actualmente." },
                    { status: 400 }
                );
            }
        }

        // Error genérico de servidor
        return NextResponse.json(
            { message: "Ocurrió un error inesperado en el servidor durante el registro." },
            { status: 500 }
        );
    }
}
