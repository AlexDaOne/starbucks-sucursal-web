import { getDb } from "./_db.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const db = await getDb();
    const data = req.body || {};

    if (!data.cliente_nombre || !Array.isArray(data.items) || data.items.length === 0) {
      return res.status(400).json({ error: "Datos de pedido incompletos" });
    }

    const folio = "SB-" + Date.now().toString().slice(-6);
    const doc = {
      folio,
      cliente_nombre: String(data.cliente_nombre).trim(),
      telefono: String(data.telefono || "").trim(),
      modalidad: data.modalidad === "Domicilio" ? "Domicilio" : "Pickup",
      direccion: String(data.direccion || "").trim(),
      items: data.items,
      total: Number(data.total || 0),
      creado_en: new Date()
    };

    const result = await db.collection("pedidos").insertOne(doc);
    return res.status(201).json({ ok: true, id: result.insertedId, folio });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
