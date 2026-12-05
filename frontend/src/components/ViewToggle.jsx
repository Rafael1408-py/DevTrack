import Icon from "./Icon.jsx";

export default function ViewToggle({ value, onChange }) {
  return (
    <div className="segmented" role="group" aria-label="Modo de visualização">
      <button type="button" className={value === "list" ? "on" : ""} aria-pressed={value === "list"} onClick={() => onChange("list")}>
        <Icon name="list" size={15} /> Lista
      </button>
      <button type="button" className={value === "board" ? "on" : ""} aria-pressed={value === "board"} onClick={() => onChange("board")}>
        <Icon name="board" size={15} /> Quadro
      </button>
    </div>
  );
}
