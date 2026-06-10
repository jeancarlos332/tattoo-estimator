"use client";

import Link from "next/link";
import StatusBadge from "./StatusBadge";

type Props = {
    quote: any;
};

export default function QuoteCard({
    quote,
}: Props) {
    const image =
        quote.reference_images?.[0]?.public_url;

    const client =
        quote.clients;

    const price =
        quote.quotes?.[0]?.final_price ??
        quote.quotes?.[0]?.suggested_price;

    return (
        <Link href={`/history/${quote.id}`}>
            <div className="border rounded-2xl p-4 mb-4 bg-white shadow-sm">

                {image ? (
                    <img
                        src={image}
                        alt="Referencia"
                        className="w-full h-48 object-cover rounded-xl mb-3"
                    />
                ) : (
                    <div className="w-full h-48 rounded-xl bg-gray-100 mb-3 flex items-center justify-center">
                        Sin imagen
                    </div>
                )}

                <div className="flex justify-between items-start">

                    <div>
                        <h2 className="font-semibold">
                            {client?.full_name}
                        </h2>

                        <p className="text-sm text-gray-500">
                            {quote.style}
                        </p>
                    </div>

                    <StatusBadge
                        status={quote.status}
                    />
                </div>

                <div className="mt-3 font-bold text-lg">
                    {price
                        ? `$${Number(price).toLocaleString()}`
                        : "Sin cotizar"}
                </div>
            </div>
        </Link>
    );
}