import "./globals.css";

export const metadata = {
    title: "Tattoo Estimator",
    description: "Cotizador de tatuajes",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="es">
            <body className="bg-slate-100">
                {children}
            </body>
        </html>
    );
}