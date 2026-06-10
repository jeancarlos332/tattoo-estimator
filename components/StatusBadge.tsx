export default function StatusBadge({
    status,
}: {
    status: string;
}) {
    const config: Record<string, string> = {
        pending: "bg-yellow-100 text-yellow-800",
        approved: "bg-green-100 text-green-800",
        rejected: "bg-red-100 text-red-800",
        completed: "bg-blue-100 text-blue-800",
    };

    const labels: Record<string, string> = {
        pending: "Pendiente",
        approved: "Aprobada",
        rejected: "Rechazada",
        completed: "Finalizada",
    };

    return (
        <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
                config[status] || "bg-gray-100"
            }`}
        >
            {labels[status] || status}
        </span>
    );
}