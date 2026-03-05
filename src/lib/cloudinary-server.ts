import { v2 as cloudinary } from 'cloudinary'
import 'server-only'

if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
    console.warn('Cloudinary config missing: NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME')
}

cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
})

/**
 * Generates a signed upload signature for secure client-side uploads.
 * Supports both images and videos.
 */
export async function getSignedUploadParams(folder: string = 'models', resourceType: 'image' | 'video' = 'image') {
    const timestamp = Math.round(new Date().getTime() / 1000)

    const params: any = {
        timestamp,
        folder,
        upload_preset: 'ml_default'
    }

    const signature = cloudinary.utils.api_sign_request(
        params,
        process.env.CLOUDINARY_API_SECRET!
    )

    return {
        timestamp,
        signature,
        apiKey: process.env.CLOUDINARY_API_KEY,
        cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
        resourceType
    }
}
