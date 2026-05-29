const TABLE_NAME = process.env.SUPABASE_MESSAGES_TABLE || "student_messages";
const PHOTO_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "letter-photos";
const MAX_MESSAGES = 500;
const MAX_IMAGE_BYTES = 2_500_000;

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

function clean(value, maxLength) {
  return String(value || "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function isConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function baseUrl() {
  return process.env.SUPABASE_URL.replace(/\/$/, "");
}

function supabaseHeaders(extra = {}) {
  return {
    apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
    ...extra
  };
}

function tableUrl(query = "") {
  return `${baseUrl()}/rest/v1/${TABLE_NAME}${query}`;
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function normalizeMessage(row) {
  return {
    id: row.id,
    name: row.name,
    role: row.role || "Student",
    text: row.text,
    photoUrl: row.photo_url || "",
    createdAt: row.created_at || row.createdAt
  };
}

function parseImageData(dataUrl) {
  if (!dataUrl) return null;
  const match = String(dataUrl).match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  const contentType = match[1] === "image/jpg" ? "image/jpeg" : match[1];
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) return null;
  const extension = contentType.split("/")[1].replace("jpeg", "jpg");
  return { contentType, buffer, extension };
}

async function uploadPhoto(imageData, messageId) {
  const image = parseImageData(imageData);
  if (!image) return "";
  const objectPath = `${messageId}.${image.extension}`;
  const uploadUrl = `${baseUrl()}/storage/v1/object/${PHOTO_BUCKET}/${objectPath}`;
  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: supabaseHeaders({
      "Content-Type": image.contentType,
      "x-upsert": "true"
    }),
    body: image.buffer
  });
  if (!response.ok) throw new Error(`Supabase photo upload failed: ${response.status}`);
  return `${baseUrl()}/storage/v1/object/public/${PHOTO_BUCKET}/${objectPath}`;
}

export default async function handler(req, res) {
  if (!isConfigured()) {
    return sendJson(res, 503, {
      configured: false,
      messages: [],
      error: "Message storage is unavailable."
    });
  }

  try {
    if (req.method === "GET") {
      const requestUrl = new URL(req.url, "http://localhost");
      const id = clean(requestUrl.searchParams.get("id"), 80);
      const select = "select=id,name,role,text,photo_url,created_at";
      const query = id
        ? `?${select}&id=eq.${encodeURIComponent(id)}&limit=1`
        : `?${select}&order=created_at.desc&limit=${MAX_MESSAGES}`;
      const response = await fetch(tableUrl(query), {
        method: "GET",
        headers: supabaseHeaders({ "Content-Type": "application/json" })
      });
      if (!response.ok) throw new Error(`Supabase read failed: ${response.status}`);
      const rows = await response.json();
      if (id) {
        return sendJson(res, 200, {
          configured: true,
          message: rows[0] ? normalizeMessage(rows[0]) : null
        });
      }
      return sendJson(res, 200, { configured: true, messages: rows.map(normalizeMessage) });
    }

    if (req.method === "POST") {
      const body = await readBody(req);
      const name = clean(body.name, 80);
      const role = clean(body.role || "Student", 100);
      const text = clean(body.text, 3000);
      if (!name || !text) return sendJson(res, 400, { error: "Please include your name and message." });

      const insertResponse = await fetch(tableUrl("?select=id,name,role,text,photo_url,created_at"), {
        method: "POST",
        headers: supabaseHeaders({ "Content-Type": "application/json", Prefer: "return=representation" }),
        body: JSON.stringify({ name, role, text })
      });
      if (!insertResponse.ok) throw new Error(`Supabase insert failed: ${insertResponse.status}`);
      const rows = await insertResponse.json();
      let row = rows[0];
      const photoUrl = await uploadPhoto(body.photoData, row.id);

      if (photoUrl) {
        const updateResponse = await fetch(tableUrl(`?id=eq.${encodeURIComponent(row.id)}&select=id,name,role,text,photo_url,created_at`), {
          method: "PATCH",
          headers: supabaseHeaders({ "Content-Type": "application/json", Prefer: "return=representation" }),
          body: JSON.stringify({ photo_url: photoUrl })
        });
        if (!updateResponse.ok) throw new Error(`Supabase photo update failed: ${updateResponse.status}`);
        row = (await updateResponse.json())[0];
      }
      return sendJson(res, 201, { configured: true, message: normalizeMessage(row) });
    }

    res.setHeader("Allow", "GET, POST");
    return sendJson(res, 405, { error: "Method not allowed" });
  } catch (error) {
    return sendJson(res, 500, { error: "Could not save or load messages right now." });
  }
}
