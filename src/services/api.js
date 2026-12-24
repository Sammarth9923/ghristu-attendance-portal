// API service for GHRISTU Attendance Portal (G H Raisoni International Skill Tech University)
// Automatically attaches Bearer authentication token to every SQL API request.

const API_BASE = '/api';
const SESSION_KEY = 'ghristu_auth_session';

function getAuthHeaders() {
  const saved = api.getSavedSession();
  const headers = { 'Content-Type': 'application/json' };
  if (saved?.token) {
    headers['Authorization'] = `Bearer ${saved.token}`;
  }
  return headers;
}

export const api = {
  getSavedSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?.token ? parsed : null;
    } catch {
      return null;
    }
  },

  saveSession(session) {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  },

  getAuthHeaders,

  async fetchState() {
    const res = await fetch(`${API_BASE}/state`, {
      headers: getAuthHeaders()
    });
    if (res.status === 401) {
      const err = new Error('UNAUTHORIZED');
      err.status = 401;
      throw err;
    }
    if (!res.ok) throw new Error('SQL Backend error: ' + res.statusText);
    return await res.json();
  },

  async addTeacher(data) {
    const res = await fetch(`${API_BASE}/teachers`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to add teacher');
    }
    return await res.json();
  },

  async updateTeacher(id, data) {
    const res = await fetch(`${API_BASE}/teachers/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update teacher');
    }
    return await res.json();
  },

  async deleteTeacher(id) {
    const res = await fetch(`${API_BASE}/teachers/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete teacher');
    }
    return await res.json();
  },

  async addStudent(data) {
    const res = await fetch(`${API_BASE}/students`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to add student');
    }
    return await res.json();
  },

  async deleteStudent(id) {
    const res = await fetch(`${API_BASE}/students/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete student');
    }
    return await res.json();
  },

  async saveAttendance(data) {
    const res = await fetch(`${API_BASE}/attendance`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to save attendance');
    }
    return await res.json();
  },

  async updateStudentAttendance(studentId, updates) {
    const res = await fetch(`${API_BASE}/attendance/student/${encodeURIComponent(studentId)}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ updates })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update student attendance');
    }
    return await res.json();
  },

  async resetStudentAttendance(studentId) {
    const res = await fetch(`${API_BASE}/attendance/student/${encodeURIComponent(studentId)}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to reset student attendance');
    }
    return await res.json();
  },

  async resetAllAttendance() {
    const res = await fetch(`${API_BASE}/attendance`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to reset all attendance');
    }
    return await res.json();
  },

  async addBatch(data) {
    const res = await fetch(`${API_BASE}/batches`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to add batch');
    }
    return await res.json();
  },

  async deleteBatch(batchCode) {
    const res = await fetch(`${API_BASE}/batches/${encodeURIComponent(batchCode)}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete batch');
    }
    return await res.json();
  },

  async resetData() {
    const res = await fetch(`${API_BASE}/reset`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to reset SQLite DB');
    }
    const json = await res.json();
    return json.data;
  }
};
