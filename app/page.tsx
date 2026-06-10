import Link from "next/link";

export default function Home() {
    return (
        <main className="min-h-screen p-6">
            <h1 className="text-3xl font-bold mb-8">
                Tattoo Estimator
            </h1>

            <div className="flex flex-col gap-4">

                <Link
                    href="/new-quote"
                    className="bg-black text-white rounded-xl p-6 text-center text-xl"
                >
                    ➕ Nueva Cotización
                </Link>

                <Link
                    className="bg-black text-white rounded-xl p-6 text-center text-xl"
                    href="/history"
                >
                    📋 Historial
                </Link>

                <button
                    className="bg-white rounded-xl p-6 text-xl shadow"
                    disabled
                >
                    📊 Dashboard (Próximamente)
                </button>

            </div>
        </main>
    );
}