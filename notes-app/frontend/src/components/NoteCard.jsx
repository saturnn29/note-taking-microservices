import '../styles/notecard.css';

export default function NoteCard({ note, onDelete }) {
  const createdAt = new Date(note.id).toLocaleString();

  return (
    <article className="note-card">
      <div className="note-card-body">
        <p className="note-content">{note.content}</p>
      </div>
      <div className="note-card-footer">
        <span className="note-timestamp">{createdAt}</span>
        <button
          id={`delete-note-${note.id}`}
          className="btn-delete"
          onClick={() => onDelete(note.id)}
          aria-label="Delete note"
          title="Delete note"
        >
          🗑️
        </button>
      </div>
    </article>
  );
}
