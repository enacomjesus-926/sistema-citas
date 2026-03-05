export function getOptimizedUrl(publicId: string, variant: 'thumbnail' | 'display' | 'og' = 'display') {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dkgleu9wc'
    const baseUrl = `https://res.cloudinary.com/${cloudName}/image/upload`

    // Watermark & Anti-Theft Layer
    const securityLayer = 'l_logo_m20_gold,o_30,g_south_east,x_20,y_20,w_100/l_logo_m20_gold,o_15,g_center,w_300'

    // Anti-Copy Metadata
    const metadata = 'fl_keep_iptc,fl_keep_attribution'

    const transforms = {
        thumbnail: `c_fill,w_400,h_533,g_face,f_auto,q_auto,${securityLayer},${metadata}`,
        display: `c_limit,w_1200,f_auto,q_auto,${securityLayer},${metadata}`,
        og: `c_fill,w_1200,h_630,f_auto,q_auto,${securityLayer},${metadata}`
    }

    return `${baseUrl}/${transforms[variant]}/${publicId}`
}
