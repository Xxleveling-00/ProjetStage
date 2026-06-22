import { useState } from "react";

export default function AchatForm({ onAdd }) {
  const [fournisseur, setFournisseur] =
    useState("");

  const [statut, setStatut] =
    useState("En attente");

  const handleSubmit = (e) => {
    e.preventDefault();

    onAdd({
      fournisseur,
      statut,
      date_achat:
        new Date().toLocaleDateString(),
      total: 0,
    });

    setFournisseur("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-2xl shadow"
    >

      <div className="grid md:grid-cols-2 gap-4">

        <input
          type="text"
          placeholder="Nom fournisseur"
          value={fournisseur}
          onChange={(e) =>
            setFournisseur(e.target.value)
          }
          className="border p-3 rounded-xl"
        />

        <select
          value={statut}
          onChange={(e) =>
            setStatut(e.target.value)
          }
          className="border p-3 rounded-xl"
        >
          <option>En attente</option>
          <option>Validé</option>
          <option>Annulé</option>
        </select>

      </div>

      <button
        type="submit"
        className="mt-5 bg-blue-600 text-white px-6 py-3 rounded-xl"
      >
        Ajouter Achat
      </button>

    </form>
  );
}