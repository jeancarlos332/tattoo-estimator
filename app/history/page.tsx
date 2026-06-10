"use client";

import { useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";

import QuoteCard from "@/components/QuoteCard";
import SearchBar from "@/components/SearchBar";

export default function HistoryPage() {
    const [quotes, setQuotes] = useState<any[]>([]);
    const [filtered, setFiltered] = useState<any[]>([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        loadQuotes();
    }, []);

    useEffect(() => {
        const term = search.toLowerCase();

        setFiltered(
            quotes.filter((quote) => {
                const client =
                    quote.clients;

                return (
                    client?.full_name
                        ?.toLowerCase()
                        .includes(term) ||
                    client?.instagram
                        ?.toLowerCase()
                        .includes(term) ||
                    client?.phone
                        ?.toLowerCase()
                        .includes(term)
                );
            })
        );
    }, [search, quotes]);

    async function loadQuotes() {
        const { data, error } =
            await supabase
                .from("tattoo_requests")
                .select(`
                    id,
                    status,
                    style,
                    created_at,

                    clients (
                        full_name,
                        instagram,
                        phone
                    ),

                    quotes (
                        suggested_price,
                        final_price
                    ),

                    reference_images (
                        public_url
                    )
                `)
                .order("created_at", {
                    ascending: false,
                });

        if (error) {
            console.error(error);
            return;
        }

        setQuotes(data || []);
        setFiltered(data || []);
    }

    return (
        <main className="max-w-md mx-auto p-4">

            <h1 className="text-2xl font-bold mb-4">
                Cotizaciones
            </h1>

            <SearchBar
                value={search}
                onChange={setSearch}
            />

            <div className="mt-4">
                {filtered.length === 0 ? (
                    <p>
                        No hay cotizaciones.
                    </p>
                ) : (
                    filtered.map((quote) => (
                        <QuoteCard
                            key={quote.id}
                            quote={quote}
                        />
                    ))
                )}
            </div>
        </main>
    );
}