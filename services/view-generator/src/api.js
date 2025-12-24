const API = "/api";

export async function login(email, password) {
  const r = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  if (!r.ok) throw new Error("Login failed");
  return r.json();
}

export async function signup(email, password) {
  const r = await fetch(`${API}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  if (!r.ok) {
    const errorData = await r.json();
    throw new Error(errorData.error || "Signup failed");
  }
  return r.json();
}

export async function listVideos(token) {
  const r = await fetch(`${API}/videos`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return r.json();
}

export async function listAllVideos(token) {
  const r = await fetch(`${API}/videos/all`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return r.json();
}

export async function uploadVideo(token, file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        const percentComplete = (e.loaded / e.total) * 100;
        onProgress(percentComplete);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          resolve({ ok: true });
        }
      } else {
        reject(new Error(`Upload failed: ${xhr.status}`));
      }
    });

    xhr.addEventListener('error', () => reject(new Error('Upload failed')));
    xhr.addEventListener('abort', () => reject(new Error('Upload cancelled')));

    xhr.open('POST', `${API}/videos/upload`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    const form = new FormData();
    form.append('video', file);
    xhr.send(form);
  });
}

export async function getStorageQuota(token) {
  const r = await fetch(`${API}/storage/quota`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!r.ok) {
    throw new Error("Failed to fetch storage quota");
  }
  return r.json();
}

export async function deleteVideo(token, id) {
  return fetch(`${API}/videos/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
}

export async function incrementView(token, id) {
  return fetch(`${API}/videos/${id}/view`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }
  });
}

export async function incrementLike(token, id) {
  return fetch(`${API}/videos/${id}/like`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }
  });
}
