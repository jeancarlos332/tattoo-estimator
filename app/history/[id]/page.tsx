"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function QuoteDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const [quote, setQuote] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [status, setStatus] = useState("pending");
    const [finalPrice, setFinalPrice] = useState("");
    const [notes, setNotes] = useState("");

    useEffect(() => {
        loadQuote();
    }, []);

    async function loadQuote() {
        const { data, error } = await supabase
            .from("tattoo_requests")
            .select(`
                *,
                clients(*),
                quotes(*),
                reference_images(*)
            `)
            .eq("id", id)
            .single();

        if (error) {
            console.error(error);
            setLoading(false);
            return;
        }

        setQuote(data);

        setStatus(data.status || "pending");

        if (data.quotes?.length > 0) {
            setFinalPrice(
                data.quotes[0].final_price?.toString() || ""
            );

            setNotes(
                data.quotes[0].decision_notes || ""
            );
        }

        setLoading(false);
    }

    async function saveChanges() {
        if (!quote) return;

        const quoteRow = quote.quotes?.[0];

        if (quoteRow) {
            const { error: quoteError } =
                await supabase
                    .from("quotes")
                    .update({
                        final_price:
                            finalPrice === ""
                                ? null
                                : Number(finalPrice),

                        decision_notes: notes,
                    })
                    .eq("id", quoteRow.id);

            if (quoteError) {
                console.error(quoteError);

                alert(
                    "Error guardando la cotización."
                );

                return;
            }
        }

        const updateData: any = {
            status,
        };

        const now = new Date().toISOString();

        if (status === "approved") {
            updateData.approved_at = now;
        }

        if (status === "rejected") {
            updateData.rejected_at = now;
        }

        if (status === "completed") {
            updateData.completed_at = now;
        }

        const { error } = await supabase
            .from("tattoo_requests")
            .update(updateData)
            .eq("id", quote.id);

        if (error) {
            console.error(error);

            alert(
                "Error actualizando el estado."
            );

            return;
        }

        alert("Cambios guardados.");

        loadQuote();
    }

    if (loading) {
        return (
            <main className="max-w-md mx-auto p-4">
                Cargando...
            </main>
        );
    }

    if (!quote) {
        return (
            <main className="max-w-md mx-auto p-4">
                Cotización no encontrada.
            </main>
        );
    }

    const client = quote.clients;

    const pricing = quote.quotes?.[0];

    return (
        <main className="max-w-md mx-auto p-4">

            <Link
                href="/history"
                className="text-blue-600"
            >
                ← Volver
            </Link>

            <h1 className="text-2xl font-bold mt-4 mb-4">
                Detalle de Cotización
            </h1>

            {/* CLIENTE */}

            <section className="border rounded-xl p-4 mb-4">

                <h2 className="font-semibold mb-2">
                    Cliente
                </h2>

                <p>
                    <strong>Nombre:</strong>{" "}
                    {client?.full_name}
                </p>

                <p>
                    <strong>Instagram:</strong>{" "}
                    {client?.instagram || "-"}
                </p>

                <p>
                    <strong>Teléfono:</strong>{" "}
                    {client?.phone || "-"}
                </p>

            </section>

            {/* REFERENCIAS */}

            <section className="border rounded-xl p-4 mb-4">

                <h2 className="font-semibold mb-3">
                    Referencias
                </h2>

                {quote.reference_images?.length > 0 ? (
                    <div className="space-y-3">

                        {quote.reference_images.map(
                            (image: any) => (
                                <img
                                    key={image.id}
                                    src={image.public_url}
                                    alt="Referencia"
                                    className="w-full rounded-xl"
                                />
                            )
                        )}

                    </div>
                ) : (
                    <p>
                        Sin imágenes.
                    </p>
                )}

            </section>

            {/* DETALLES */}

            <section className="border rounded-xl p-4 mb-4">

                <h2 className="font-semibold mb-2">
                    Detalles
                </h2>

                <p>
                    <strong>Estilo:</strong>{" "}
                    {quote.style}
                </p>

                <p>
                    <strong>Complejidad:</strong>{" "}
                    {quote.complexity}
                </p>

                <p>
                    <strong>Zona:</strong>{" "}
                    {quote.body_area}
                </p>

                <p>
                    <strong>Tamaño:</strong>{" "}
                    {quote.width_cm} × {quote.height_cm} cm
                </p>

            </section>

            {/* COTIZACIÓN */}

            <section className="border rounded-xl p-4">

                <h2 className="font-semibold mb-3">
                    Cotización
                </h2>

                <p>
                    <strong>
                        Precio sugerido:
                    </strong>{" "}
                    {pricing?.suggested_price
                        ? `$${Number(
                              pricing.suggested_price
                          ).toLocaleString()}`
                        : "-"}
                </p>

                <p className="mb-4">
                    <strong>
                        Horas estimadas:
                    </strong>{" "}
                    {pricing?.estimated_hours ?? "-"}
                </p>

                <label className="block mb-2">
                    Precio final
                </label>

                <input
                    type="number"
                    value={finalPrice}
                    onChange={(e) =>
                        setFinalPrice(
                            e.target.value
                        )
                    }
                    className="w-full border rounded-xl p-3 mb-4"
                />

                <label className="block mb-2">
                    Estado
                </label>

                <select
                    value={status}
                    onChange={(e) =>
                        setStatus(
                            e.target.value
                        )
                    }
                    className="w-full border rounded-xl p-3 mb-4"
                >
                    <option value="pending">
                        Pendiente
                    </option>

                    <option value="approved">
                        Aprobada
                    </option>

                    <option value="rejected">
                        Rechazada
                    </option>

                    <option value="completed">
                        Finalizada
                    </option>
                </select>

                <label className="block mb-2">
                    Notas
                </label>

                <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) =>
                        setNotes(
                            e.target.value
                        )
                    }
                    className="w-full border rounded-xl p-3 mb-4"
                />

                <button
                    onClick={saveChanges}
                    className="w-full bg-black text-white rounded-xl p-3"
                >
                    Guardar cambios
                </button>

            </section>

        </main>
    );
}