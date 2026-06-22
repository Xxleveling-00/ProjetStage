export default function AchatTable({
  achats,
}) {
  return (
    <div className="bg-white rounded-2xl shadow overflow-hidden">

      <table className="w-full">

        <thead className="bg-slate-100">

          <tr>

            <th className="p-4">
              Fournisseur
            </th>

            <th className="p-4">
              Date
            </th>

            <th className="p-4">
              Statut
            </th>

          </tr>

        </thead>

        <tbody>

          {achats.map((achat) => (

            <tr
              key={achat.id}
              className="border-t"
            >

              <td className="p-4">
                {achat.fournisseur}
              </td>

              <td className="p-4">
                {achat.date_achat}
              </td>

              <td className="p-4">
                {achat.statut}
              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}