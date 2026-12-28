interface TextInputProps {
  placeholder: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function TextInput({ placeholder, onChange }: TextInputProps) {
  return (
    <input
      placeholder={placeholder}
      onChange={onChange}
      style={{
        padding: 10,
        margin: 10,
        borderRadius: 5,
        borderColor: "black",
        borderWidth: 1,
      }}
    />
  );
}
