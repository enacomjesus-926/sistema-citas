import { v2 as cloudinary } from "cloudinary";
import sharp from "sharp";
import { Readable } from "stream";

// Configuración de Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export class MediaService {
    /**
     * Valida los "Magic Bytes" de un buffer para asegurar que es una imagen.
     */
    static isImage(buffer: Buffer): boolean {
        const hex = buffer.toString("hex", 0, 4).toUpperCase();
        const magicNumbers: Record<string, string> = {
            "89504E47": "png",
            "FFD8FF": "jpg",
            "47494638": "gif",
            "52494646": "webp", // WebP starts with RIFF...WEBP
        };

        // JPEG is 3 bytes,THERS are 4.
        if (hex.startsWith("FFD8FF")) return true;
        return Object.keys(magicNumbers).some((key) => hex.startsWith(key));
    }

    /**
     * Optimiza una imagen: redimensiona, convierte a WebP y añade marca de agua.
     */
    static async optimizeImage(buffer: Buffer, platformName: string = "Models 2.0"): Promise<Buffer> {
        const image = sharp(buffer);
        const metadata = await image.metadata();

        // 1. Redimensionar si es más ancha de 1200px
        if (metadata.width && metadata.width > 1200) {
            image.resize({ width: 1200, withoutEnlargement: true });
        }

        // 2. Preparar marca de agua
        const watermarkSvg = `
      <svg width="300" height="60">
        <style>
          .text { fill: rgba(255, 255, 255, 0.5); font-size: 24px; font-weight: bold; font-family: sans-serif; }
        </style>
        <text x="10" y="40" class="text">${platformName}</text>
      </svg>
    `;

        // 3. Procesar: Marca de agua + WebP 80
        return await image
            .composite([
                {
                    input: Buffer.from(watermarkSvg),
                    gravity: "southeast",
                },
            ])
            .webp({ quality: 80 })
            .toBuffer();
    }

    /**
     * Sube un buffer a Cloudinary y devuelve la URL segura.
     */
    static async uploadToCloudinary(buffer: Buffer, folder: string = "models"): Promise<string> {
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                { folder, resource_type: "image" },
                (error, result) => {
                    if (error) return reject(error);
                    if (result) resolve(result.secure_url);
                    else reject(new Error("Cloudinary upload failed"));
                }
            );

            // Convert buffer to stream and pipe to cloudinary
            const readableStream = new Readable();
            readableStream.push(buffer);
            readableStream.push(null);
            readableStream.pipe(uploadStream);
        });
    }
}
