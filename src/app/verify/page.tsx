import VerificationForm from '@/components/auth/VerificationForm'
import Navbar from '@/components/Navbar'

export default function VerificationPage() {
    return (
        <main className="min-h-screen bg-[#050505] text-white">
            <Navbar />

            <div className="mx-auto max-w-7xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
                <div className="mb-12 text-center">
                    <h1 className="text-4xl font-light uppercase tracking-[0.2em] font-serif italic text-white">
                        Mesa de <span className="text-accent">Excelencia</span>
                    </h1>
                    <div className="mt-4 flex items-center justify-center gap-4">
                        <div className="h-px w-12 bg-zinc-800" />
                        <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em]">
                            Portal de Registro para Perfiles de Alto Patrón
                        </p>
                        <div className="h-px w-12 bg-zinc-800" />
                    </div>
                </div>

                <VerificationForm />

                <div className="mt-16 text-center">
                    <p className="text-[9px] font-bold text-zinc-700 uppercase tracking-[0.3em] max-w-xl mx-auto leading-relaxed">
                        Al completar este proceso, tu perfil entrará en un periodo de auditoría de 24h.
                        La veracidad de los datos es mandatoria para obtener el sello Heritage.
                        Cualquier inconsistencia resultará en la denegación permanente del servicio.
                    </p>
                </div>
            </div>
        </main>
    )
}
