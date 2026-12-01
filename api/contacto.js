import { getDb } from "./_db.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const db = await getDb();
    const data = req.body || {};

    if (!data.nombre || !data.correo || !data.mensaje) {
      return res.status(400).json({ error: "Faltan campos de contacto" });
    }

    const doc = {
      nombre: String(data.nombre).trim(),
      correo: String(data.correo).trim(),
      mensaje: String(data.mensaje).trim(),
      creado_en: new Date()
    };

    const result = await db.collection("mensajes_contacto").insertOne(doc);
    return res.status(201).json({ ok: true, id: result.insertedId });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
