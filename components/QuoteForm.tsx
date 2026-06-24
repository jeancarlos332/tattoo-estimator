"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function QuoteForm() {

    const [loading, setLoading] = useState(false);

    const [result, setResult] = useState<any>(null);

    const [file, setFile] = useState<File | null>(null);

    const [styles, setStyles] = useState<any[]>([]);

    const [complexities, setComplexities] = useState<any[]>([]);

    const [preview, setPreview] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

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

    const complexityLabels: Record<string, string> = {
        low: "Bajo",
        medium: "Medio",
        high: "Alto",
    };

    const complexityOrder: Record<string, number> = {
        low: 1,
        medium: 2,
        high: 3,
    };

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

    const handleReset = () => {
        setForm({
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

        setFile(null);
        setPreview(null);
        setResult(null);
        setLoading(false);
        fileInputRef.current && (fileInputRef.current.value = "");
    };
    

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

        if (!file) {
            alert("Debes subir una imagen de referencia.");
            return;
        }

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
                type="number"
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

<div className="space-y-4">
    <label
        htmlFor="reference-image"
        className="
            flex flex-col items-center justify-center
            w-full h-40
            border-2 border-dashed border-gray-300
            rounded-xl
            cursor-pointer
            hover:border-black
            hover:bg-gray-50
            transition
        "
    >
        <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-10 h-10 mb-2 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 0115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
        </svg>

        <span className="font-medium">
            Subir imagen de referencia
        </span>

        <span className="text-sm text-gray-500 mt-1">
            JPG, PNG o WEBP
        </span>

        {file && (
            <span className="mt-2 text-sm font-medium text-green-600">
                ✓ {file.name}
            </span>
        )}
    </label>

    <input
        id="reference-image"
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
            const selected = e.target.files?.[0];

            if (!selected) return;

            setFile(selected);
            setPreview(URL.createObjectURL(selected));
        }}
    />

    {preview && (
    <div className="relative">
        <img
            src={preview}
            alt="Vista previa"
            className="
                w-full
                rounded-xl
                border
                shadow-sm
                max-h-96
                object-contain
            "
        />

    </div>
)}
</div>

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

                {[...complexities]
                    .sort(
                    (a, b) =>
                        complexityOrder[a.complexity] -
                        complexityOrder[b.complexity]
                    )
                    .map((item) => (
                    <option
                        key={item.complexity}
                        value={item.complexity}
                    >
                        {complexityLabels[item.complexity]}
                    </option>
                    ))}
            </select>

            <div className="flex gap-3">
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-black text-white p-4 rounded flex-1"
                >
                    {loading ? "Calculando..." : "Cotizar"}
                </button>

                <button
                    type="button"
                    onClick={handleReset}
                    disabled={loading}
                    className="bg-gray-200 text-black p-4 rounded flex-1"
                >
                    Limpiar
                </button>
            </div>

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