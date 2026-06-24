"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function QuoteForm() {

    const [loading, setLoading] = useState(false);

    const [result, setResult] = useState<any>(null);

    const [file, setFile] = useState<File | null>(null);

    const [styles, setStyles] = useState<any[]>([]);

    const [complexities, setComplexities] = useState<any[]>([]);

    const [preview, setPreview] = useState<string | null>(null);

    useEffect(() => {
        loadOptions();
    }, []);

    async function loadOptions() {
        const { data } = await supabase
            .from("style_factors")
            .select("style_name")
            .order("style_name");

        setStyles(data || []);

        const { data: complexityData } =
            await supabase
                .from("complexity_factors")
                .select("complexity");

        setComplexities(complexityData || []);
    }

    const [form, setForm] = useState({
        full_name: "",
        phone: "",
        instagram: "",
        width_cm: "",
        height_cm: "",
        body_area: "",
        style: "",
        complexity: "",
        has_color: false,
        is_coverup: false,
        custom_design: true,
        customer_notes: "",
    });
    

    async function handleSubmit(
        e: React.FormEvent
    ) {

        e.preventDefault();

        if (
            !form.full_name.trim() ||
            !form.phone.trim() ||
            !form.width_cm ||
            !form.height_cm ||
            !form.body_area.trim() ||
            !form.style ||
            !form.complexity
            ) {
            alert("Por favor completa todos los campos obligatorios.");
            return;
        }

        const width = Number(form.width_cm);
        const height = Number(form.height_cm);

        if (isNaN(width) || width <= 0) {
        alert("El ancho debe ser un número mayor a 0.");
        return;
        }

        if (isNaN(height) || height <= 0) {
        alert("El alto debe ser un número mayor a 0.");
        return;
        }

        if (!/^[0-9]{7,15}$/.test(form.phone.replace(/\s/g, ""))) {
        alert("Ingresa un teléfono válido.");
        return;
        }

        try {

            setLoading(true);


                const {
                    data: client,
                    error: clientError,
                } = await supabase
                    .from("clients")
                    .insert({
                        full_name: form.full_name,
                        phone: form.phone,
                        instagram: form.instagram,
                    })
                    .select()
                    .single();

                console.log("CLIENT:", client);
                console.log("CLIENT ERROR:", clientError);

                if (clientError || !client) {
                    alert(
                        `Error creando cliente: ${
                            clientError?.message ?? "cliente nulo"
                        }`
                    );

                    return;
                }

 
            let filename = "";

            if (file) {

                filename =
                    `${Date.now()}-${file.name}`;

                const { error: uploadError } =
                await supabase.storage
                    .from("references")
                    .upload(filename, file);

                console.log("UPLOAD ERROR:", uploadError);
     
                if (uploadError) {
                alert(
                    `Error Storage: ${uploadError.message}`
                );
                return;
                }
            }


           const { data: publicUrlData } =
                supabase.storage
                    .from("references")
                    .getPublicUrl(filename);

                const publicUrl =
                publicUrlData.publicUrl;

                
            const {
                data: request,
                error: requestError,
            } = await supabase
                .from("tattoo_requests")
                .insert({
                    client_id: client.id,
                    width_cm: Number(form.width_cm),
                    height_cm: Number(form.height_cm),
                    body_area: form.body_area,
                    style: form.style,
                    complexity: form.complexity,
                    has_color: form.has_color,
                    is_coverup: form.is_coverup,
                    custom_design: form.custom_design,
                    customer_notes: form.customer_notes,
                })
                .select()
                .single();

            console.log("REQUEST:", request);
            console.log("REQUEST ERROR:", requestError);

            if (requestError || !request) {
                alert(
                    `Error creando solicitud: ${
                        requestError?.message ?? "request nulo"
                    }`
                );

                return;
            }




            if (filename) {

                const {
                data: referenceData,
                error: referenceError,
                } = await supabase
                .from("reference_images")
                .insert({
                    tattoo_request_id: request.id,
                    storage_path: filename,
                    public_url: publicUrl,
                });

                console.log("REFERENCE:", referenceData);
                console.log("REFERENCE ERROR:", referenceError);

                if (referenceError) {
                alert(
                    `Error reference_images: ${referenceError.message}`
                );
                return;
                }
            }


            const { data, error } =
                await supabase.rpc(
                    "calculate_quote",
                    {
                        request_uuid: request.id,
                    }
                );
            
            console.log("DATA", data)
            console.log("ERROR", error)

            setResult(data);

            const {
                error: quoteError,
            } = await supabase
                .from("quotes")
                .insert({
                    tattoo_request_id: request.id,
                    suggested_price: data.suggested_price,
                    estimated_hours: data.estimated_hours,
                });

            console.log("QUOTE ERROR:", quoteError);

            if (quoteError) {
                alert("Error creando la cotización.");
                return;
            }


        } catch (err) {

            console.error(err);

            alert("Error creando cotización");

        } finally {

            setLoading(false);
        }
    }

    return (

        <form
            onSubmit={handleSubmit}
            className="space-y-4"
        >

            <input
                required
                placeholder="Nombre cliente"
                className="w-full p-3 rounded"
                value={form.full_name}
                onChange={(e) =>
                    setForm({
                        ...form,
                        full_name: e.target.value,
                    })
                }
            />

            <input
                required
                placeholder="Teléfono"
                className="w-full p-3 rounded"
                value={form.phone}
                onChange={(e) =>
                    setForm({
                        ...form,
                        phone: e.target.value,
                    })
                }
            />

            <input
                placeholder="Instagram"
                className="w-full p-3 rounded"
                value={form.instagram}
                onChange={(e) =>
                    setForm({
                        ...form,
                        instagram: e.target.value,
                    })
                }
            />

            <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                    const selected = e.target.files?.[0];

                    if (!selected) return;

                    setFile(selected);

                    setPreview(URL.createObjectURL(selected));
                }}
            />

            {preview && (
                <div className="mt-4">
                    <img
                        src={preview}
                        alt="Vista previa"
                        className="w-full rounded-xl border max-h-80 object-contain"
                    />
                </div>
            )}

            <input
                required
                type="number"
                min="1"
                step="0.1"
                placeholder="Ancho (cm) *"
                className="w-full p-3 rounded"
                value={form.width_cm}
                onChange={(e) =>
                    setForm({
                        ...form,
                        width_cm: e.target.value,
                    })
                }
            />

            <input
                required
                type="number"
                min="1"
                step="0.1"
                placeholder="Alto (cm) *"
                className="w-full p-3 rounded"
                value={form.height_cm}
                onChange={(e) =>
                    setForm({
                        ...form,
                        height_cm: e.target.value,
                    })
                }
            />

            <input
                required
                placeholder="Zona del cuerpo *"
                className="w-full p-3 rounded"
                value={form.body_area}
                onChange={(e) =>
                    setForm({
                        ...form,
                        body_area: e.target.value,
                    })
                }
            />

            <select
                required
                className="w-full p-3 rounded"
                value={form.style}
                onChange={(e) =>
                    setForm({
                        ...form,
                        style: e.target.value,
                    })
                }
            >
                <option value="">
                    Selecciona un estilo
                </option>

                {styles.map((style) => (
                    <option
                        key={style.style_name}
                        value={style.style_name}
                    >
                        {style.style_name}
                    </option>
                ))}
            </select>

            <select
                required
                className="w-full p-3 rounded"
                value={form.complexity}
                onChange={(e) =>
                    setForm({
                        ...form,
                        complexity: e.target.value,
                    })
                }
            >
                <option value="">
                    Selecciona complejidad
                </option>

                {complexities.map((item) => (
                    <option
                        key={item.complexity}
                        value={item.complexity}
                    >
                        {item.complexity}
                    </option>
                ))}
            </select>

            <button
                disabled={loading}
                className="bg-black text-white p-4 rounded w-full"
            >
                {
                    loading
                        ? "Calculando..."
                        : "Cotizar"
                }
            </button>

            {
                result && (

                    <div className="bg-green-100 p-4 rounded">

                        <p>
                            Precio sugerido:
                        </p>

                        <p className="text-2xl font-bold">
                            $
                            {
                                Number(
                                    result.suggested_price
                                ).toLocaleString()
                            }
                        </p>

                        <p>
                            Horas estimadas:
                            {" "}
                            {
                                result.estimated_hours
                            }
                        </p>

                    </div>
                )
            }

        </form>
    );
}