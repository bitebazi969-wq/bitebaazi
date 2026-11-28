export async function onRequestPost({ request, env }) {
  try {
    const data = await request.json();
    const name = String(data.name || '').trim().slice(0,100);
    const phone = String(data.phone || '').trim().slice(0,30);
    const details = String(data.details || '').trim().slice(0,2000);
    if (!name || !phone || !details) return Response.json({error:'Please complete all fields.'},{status:400});
    await env.DB.prepare('INSERT INTO orders (name, phone, details, status) VALUES (?, ?, ?, ?)')
      .bind(name, phone, details, 'New').run();
    return Response.json({ok:true});
  } catch { return Response.json({error:'Unable to save request.'},{status:500}); }
}
export async function onRequestGet({ request, env }) {
  const token = (request.headers.get('Authorization') || '').replace(/^Bearer\\s+/i,'');
  if (!env.ADMIN_PASSWORD || token !== env.ADMIN_PASSWORD) return Response.json({error:'Unauthorized'},{status:401});
  const { results } = await env.DB.prepare('SELECT id,name,phone,details,status,created_at FROM orders ORDER BY id DESC LIMIT 200').all();
  return Response.json({orders:results});
}
