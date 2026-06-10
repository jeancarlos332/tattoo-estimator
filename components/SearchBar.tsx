type Props = {
    value: string;
    onChange: (value: string) => void;
};

export default function SearchBar({
    value,
    onChange,
}: Props) {
    return (
        <input
            type="text"
            placeholder="Buscar cliente..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full border rounded-xl p-3"
        />
    );
}