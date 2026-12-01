import { getDb } from "./_db.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const db = await getDb();
    const data = req.body || {};

    if (!data.cliente_nombre || !data.fecha || !data.hora) {
      return res.status(400).json({ error: "Faltan datos de reservación" });
    }

    const folio = "RS-" + Date.now().toString().slice(-6);
    const doc = {
      folio,
      cliente_nombre: String(data.cliente_nombre).trim(),
      fecha: String(data.fecha).trim(),
      hora: String(data.hora).trim(),
      personas: Number(data.personas || 1),
      creado_en: new Date()
    };

    const result = await db.collection("reservaciones").insertOne(doc);
    return res.status(201).json({ ok: true, id: result.insertedId, folio });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
