import { Search, Plus, Pencil, Trash2, X, MapPin, Phone, Mail, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import ClientsStats from "../../features/clients/components/ClientsStats";
import { clientsApi } from "../../services/api";
import type { Client, ClientStatus } from "../../features/clients/types/client.types";

const Clients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  useEffect(() => {
    clientsApi.getAll().then(setClients).catch(() => {}).finally(() => setLoadingData(false));
  }, []);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    adresse: "",
    city: "",
    status: "ACTIVE" as ClientStatus,
  });

  const filteredClients = clients.filter((c) =>
    `${c.nom} ${c.prenom} ${c.email} ${c.telephone} ${c.city}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalRevenue = clients.reduce((acc, c) => acc + c.totalPurchases, 0);
  const activeClients = clients.filter((c) => c.status === "ACTIVE").length;
  const newClients = clients.filter((c) => c.createdAt >= "2025-03-01").length;

  const openAddModal = () => {
    setEditingClient(null);
    setFormData({ nom: "", prenom: "", email: "", telephone: "", adresse: "", city: "", status: "ACTIVE" });
    setShowModal(true);
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setFormData({
      nom: client.nom,
      prenom: client.prenom,
      email: client.email,
      telephone: client.telephone,
      adresse: client.adresse,
      city: client.city,
      status: client.status,
    });
    setShowModal(true);
  };
const handleDelete = async (id: number) => {
  try {
    await clientsApi.delete(id);
    setClients(clients.filter(c => c.id !== id));
    toast.success("Client supprimé");
  } catch {
    toast.error("Erreur suppression");
  }
};

const handleSubmit = async () => {
  if (!formData.nom || !formData.prenom || !formData.telephone) {
    toast.error("Remplissez les champs obligatoires");
    return;
  }

  try {
    if (editingClient) {
      const updated = await clientsApi.update(editingClient.id, formData);
      setClients(clients.map(c => c.id === editingClient.id ? { ...c, ...updated } : c));
      toast.success("Client modifié ✓");
    } else {
      const created = await clientsApi.create(formData);
      setClients([created, ...clients]);
      toast.success("Client ajouté ✓");
    }
    setShowModal(false);
  } catch {
    toast.error("Erreur lors de la sauvegarde");
  }
};

  return (
    <div className="p-8 space-y-8">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-white">Clients</h1>
          <p className="text-gray-400 mt-2">Gestion de la clientèle Sellora</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={openAddModal}
          className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl"
        >
          <Plus size={20} />
          Ajouter client
        </motion.button>
      </div>

      {/* STATS */}
      <ClientsStats
        totalClients={clients.length}
        activeClients={activeClients}
        revenue={totalRevenue}
        newClients={newClients}
      />

      {/* SEARCH */}
      <div className="relative">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom, email, téléphone ou ville..."
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 outline-none text-white placeholder:text-gray-500"
        />
      </div>

      {/* TABLE */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl">

        {/* HEAD */}
        <div className="grid grid-cols-7 px-6 py-5 bg-white/5 text-gray-400 font-semibold border-b border-white/10 text-sm">
          <div className="col-span-2">Client</div>
          <div>Téléphone</div>
          <div>Adresse</div>
          <div>Achats</div>
          <div>Statut</div>
          <div>Actions</div>
        </div>

        {/* BODY */}
        <AnimatePresence>
          {filteredClients.map((client, i) => (
            <motion.div
              key={client.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: i * 0.04 }}
              className="grid grid-cols-7 items-center px-6 py-4 border-b border-white/5 hover:bg-white/5 transition group"
            >
              {/* CLIENT */}
              <div className="col-span-2 flex items-center gap-4">
                <div className="relative">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/10 group-hover:border-cyan-500/40 transition-colors flex items-center justify-center text-gray-400 font-bold text-sm">
                    {(client.prenom?.[0] ?? "") + (client.nom?.[0] ?? "")}
                  </div>
                  <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#081028] ${client.status === "ACTIVE" ? "bg-green-400" : "bg-gray-500"}`} />
                </div>
                <div>
                  <p className="text-white font-bold">{client.prenom} {client.nom}</p>
                  <p className="text-gray-500 text-xs flex items-center gap-1">
                    <Mail size={10} />
                    {client.email}
                  </p>
                </div>
              </div>

              {/* TELEPHONE */}
              <div className="text-gray-400 text-sm flex items-center gap-1">
                <Phone size={12} className="text-gray-500" />
                {client.telephone}
              </div>

              {/* ADRESSE */}
              <div className="text-gray-400 text-sm flex items-center gap-1">
                <MapPin size={12} className="text-gray-500 flex-shrink-0" />
                <span className="truncate">{client.adresse}, {client.city}</span>
              </div>

              {/* ACHATS */}
              <div className="text-cyan-400 font-bold text-sm">
                {client.totalPurchases.toLocaleString()} DH
              </div>

              {/* STATUT */}
              <div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  client.status === "ACTIVE"
                    ? "bg-green-500/20 text-green-400"
                    : "bg-red-500/20 text-red-400"
                }`}>
                  {client.status === "ACTIVE" ? "Actif" : "Inactif"}
                </span>
              </div>

              {/* ACTIONS */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEditModal(client)}
                  className="w-9 h-9 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 flex items-center justify-center transition-colors border border-cyan-500/20"
                  title="Modifier"
                >
                  <Pencil size={14} className="text-cyan-400" />
                </button>
                <button
                  onClick={() => handleDelete(client.id)}
                  className="w-9 h-9 rounded-xl bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors border border-red-500/20"
                  title="Supprimer"
                >
                  <Trash2 size={14} className="text-red-400" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* MODAL */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 20 }}
              className="w-full max-w-2xl rounded-3xl bg-[#081028] border border-white/10 p-8 max-h-[90vh] overflow-auto"
            >

              {/* MODAL HEADER */}
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black text-white">
                  {editingClient ? "Modifier client" : "Nouveau client"}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white transition-colors"
                >
                  <X size={22} />
                </button>
              </div>

              {/* AVATAR UPLOAD */}

              {/* FORM */}
              <div className="grid grid-cols-2 gap-5">

                {/* NOM */}
                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">
                    Nom <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    placeholder="Ex: Benali"
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm focus:border-cyan-500/50 transition-colors"
                  />
                </div>

                {/* PRENOM */}
                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">
                    Prénom <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.prenom}
                    onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                    placeholder="Ex: Ahmed"
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm focus:border-cyan-500/50 transition-colors"
                  />
                </div>

                {/* EMAIL */}
                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@gmail.com"
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm focus:border-cyan-500/50 transition-colors"
                  />
                </div>

                {/* TELEPHONE */}
                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">
                    Téléphone <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.telephone}
                    onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                    placeholder="+212 6XX XXX XXX"
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm focus:border-cyan-500/50 transition-colors"
                  />
                </div>

                {/* VILLE */}
                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Ville</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Ex: Casablanca"
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm focus:border-cyan-500/50 transition-colors"
                  />
                </div>

                {/* STATUT */}
                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Statut</label>
                  <div className="flex gap-3 h-12">
                    {(["ACTIVE", "INACTIVE"] as ClientStatus[]).map((s) => (
                      <button
                        key={s}
                        onClick={() => setFormData({ ...formData, status: s })}
                        className={`flex-1 rounded-2xl text-sm font-bold border transition-all ${
                          formData.status === s
                            ? s === "ACTIVE"
                              ? "bg-green-500/20 text-green-400 border-green-500/40"
                              : "bg-red-500/20 text-red-400 border-red-500/40"
                            : "bg-white/5 text-gray-400 border-white/10"
                        }`}
                      >
                        {s === "ACTIVE" ? "Actif" : "Inactif"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* ADRESSE */}
                <div className="col-span-2">
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Adresse</label>
                  <textarea
                    value={formData.adresse}
                    onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                    placeholder="Ex: 12 Rue Hassan II, Quartier Maarif..."
                    rows={2}
                    className="w-full rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 py-3 text-white outline-none text-sm resize-none focus:border-cyan-500/50 transition-colors"
                  />
                </div>

              </div>

              {/* SUBMIT */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                className="w-full mt-8 h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold hover:opacity-90 transition-opacity shadow-2xl"
              >
                {editingClient ? "Modifier client" : "Ajouter client"}
              </motion.button>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Clients;