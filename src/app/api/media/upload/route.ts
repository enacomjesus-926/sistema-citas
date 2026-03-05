import { NextResponse } from "next/server";
import { MediaService } from "@/services/mediaService";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;
        const profileId = formData.get("profileId") as string;

        // 1. Verificación básica de autenticación (Placeholder)
        // En un sistema real, aquí verificaríamos la sesión del usuario.
        // const session = await getSession(); if (!session) return ...
        if (!profileId) {
            return NextResponse.json(
                { message: "profileId es requerido" },
                { status: 400 }
            );
        }

        if (!file) {
            return NextResponse.json(
                { message: "No se encontró el archivo" },
                { status: 400 }
            );
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        // 2. Validación de Magic Bytes (Seguridad)
        if (!MediaService.isImage(buffer)) {
            return NextResponse.json(
                { message: "El archivo no es una imagen válida" },
                { status: 400 }
            );
        }

        // 3. Optimización con Sharp (Resize, WebP, Watermark)
        const optimizedBuffer = await MediaService.optimizeImage(buffer);

        // 4. Subida a Cloudinary
        const imageUrl = await MediaService.uploadToCloudinary(optimizedBuffer);

        // 5. Registro en Prisma
        const media = await prisma.media.create({
            data: {
                profileId,
                url: imageUrl,
                type: "IMAGE",
                order: 0, // Podría recibirse por FormData
                isBlurred: false,
            },
        });

        return NextResponse.json(
            {
                message: "Imagen subida y optimizada con éxito",
                url: media.url,
                id: media.id
            },
            { status: 201 }
        );

    } catch (error: any) {
        console.error("[UPLOAD_ERROR]:", error);
        return NextResponse.json(
            { message: "Error interno durante la subida" },
            { status: 500 }
        );
    }
}
